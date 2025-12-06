/**
 * NFT minting via Thirdweb SDK on Base
 */

import { ThirdwebSDK } from 'thirdweb';
import { BaseMainnet } from '@thirdweb-dev/chains';
import fs from 'fs';
import path from 'path';
import { ethers } from 'ethers';
import { logger } from './logger.js';

const THIRDWEB_SECRET_KEY = process.env.THIRDWEB_SECRET_KEY;
const THIRDWEB_CLIENT_ID = process.env.THIRDWEB_CLIENT_ID;
const CONTRACT_ADDRESS = process.env.NFT_CONTRACT_ADDRESS;
const WALLET_PRIVATE_KEY = process.env.WALLET_PRIVATE_KEY;
const BASE_RPC_URL = process.env.BASE_RPC_URL || 'https://mainnet.base.org';
const CHAIN_ID = parseInt(process.env.CHAIN_ID) || 8453;

const FLOOR_PRICE = process.env.NFT_FLOOR_PRICE || '0.08';
const ROYALTY_BPS = parseInt(process.env.NFT_ROYALTY_BPS) || 1000; // 10%

/**
 * Initialize Thirdweb SDK
 */
async function initializeSDK() {
  try {
    const sdk = ThirdwebSDK.fromPrivateKey(
      WALLET_PRIVATE_KEY,
      {
        chainId: CHAIN_ID,
        rpcUrl: BASE_RPC_URL,
        clientId: THIRDWEB_CLIENT_ID,
        secretKey: THIRDWEB_SECRET_KEY
      }
    );
    
    return sdk;
  } catch (error) {
    logger.error(`SDK initialization failed: ${error.message}`);
    throw error;
  }
}

/**
 * Upload image and metadata to IPFS
 */
async function uploadToIPFS(sdk, imagePath, metadata) {
  logger.info('☁️ Uploading to IPFS...');
  
  try {
    // Read image file
    const imageData = fs.readFileSync(imagePath);
    const imageBuffer = Buffer.from(imageData);
    
    // Upload image
    const imageUri = await sdk.storage.upload(imageBuffer);
    logger.info(`✅ Image uploaded: ${imageUri}`);
    
    // Create metadata with image
    const fullMetadata = {
      ...metadata,
      image: imageUri,
      animation_url: null,
      external_url: metadata.postUrl,
      attributes: [
        {
          trait_type: 'Date',
          value: metadata.date
        },
        {
          trait_type: 'Edition',
          value: metadata.edition.toString()
        },
        {
          trait_type: 'Type',
          value: 'Brutal Propaganda'
        },
        {
          trait_type: 'Generator',
          value: 'Digital Prophet AI'
        }
      ]
    };
    
    // Upload metadata
    const metadataUri = await sdk.storage.upload(fullMetadata);
    logger.info(`✅ Metadata uploaded: ${metadataUri}`);
    
    return {
      imageUri,
      metadataUri,
      metadata: fullMetadata
    };
    
  } catch (error) {
    logger.error(`IPFS upload failed: ${error.message}`);
    throw error;
  }
}

/**
 * Mint NFT on contract
 */
export async function mintNFT({ title, description, imagePath, metadata }) {
  logger.info('💎 Minting NFT on Base...');
  
  try {
    // Initialize SDK
    const sdk = await initializeSDK();
    
    // Get contract
    const contract = await sdk.getContract(CONTRACT_ADDRESS, 'edition');
    
    // Upload to IPFS
    const { metadataUri, imageUri } = await uploadToIPFS(sdk, imagePath, {
      name: title,
      description: `${process.env.NFT_DESCRIPTION_PREFIX || ''}\n\n${description}`,
      ...metadata
    });
    
    // Mint NFT
    logger.info('⛏️ Executing mint transaction...');
    
    const tx = await contract.erc1155.mintTo(
      await sdk.wallet.getAddress(),
      {
        metadata: {
          name: title,
          description: description,
          image: imageUri
        },
        supply: 1 // 1/1 edition
      }
    );
    
    const tokenId = tx.id;
    
    logger.info(`✅ NFT Minted! Token ID: ${tokenId}`);
    
    // Get NFT details
    const nft = await contract.erc1155.get(tokenId);
    
    // Construct OpenSea URL
    const openSeaUrl = `https://opensea.io/assets/base/${CONTRACT_ADDRESS}/${tokenId}`;
    
    return {
      tokenId: tokenId.toString(),
      transactionHash: tx.receipt.transactionHash,
      url: openSeaUrl,
      metadataUri,
      imageUri,
      contractAddress: CONTRACT_ADDRESS,
      chain: 'base',
      supply: 1,
      nftData: nft
    };
    
  } catch (error) {
    logger.error(`NFT minting failed: ${error.message}`);
    throw error;
  }
}

/**
 * Mint via Highlight.xyz (alternative)
 */
export async function mintViaHighlight({ title, description, imagePath, metadata }) {
  logger.info('💎 Minting NFT via Highlight.xyz...');
  
  const HIGHLIGHT_API_KEY = process.env.HIGHLIGHT_API_KEY;
  const HIGHLIGHT_COLLECTION_ID = process.env.HIGHLIGHT_COLLECTION_ID;
  
  if (!HIGHLIGHT_API_KEY || !HIGHLIGHT_COLLECTION_ID) {
    throw new Error('Highlight.xyz credentials not configured');
  }
  
  try {
    // Upload image to Highlight
    // (Implement Highlight.xyz API integration here)
    // Documentation: https://docs.highlight.xyz
    
    logger.warn('Highlight.xyz integration not yet implemented');
    throw new Error('Use Thirdweb instead');
    
  } catch (error) {
    logger.error(`Highlight minting failed: ${error.message}`);
    throw error;
  }
}

/**
 * Test function
 */
export async function testMinter() {
  // Create test image
  const testImagePath = path.join(process.cwd(), 'temp', 'test-nft.jpg');
  
  if (!fs.existsSync(path.dirname(testImagePath))) {
    fs.mkdirSync(path.dirname(testImagePath), { recursive: true });
  }
  
  // Simple 1x1 red pixel for testing
  const sharp = (await import('sharp')).default;
  await sharp({
    create: { width: 100, height: 100, channels: 3, background: { r: 255, g: 0, b: 0 } }
  })
    .jpeg()
    .toFile(testImagePath);
  
  const testData = {
    title: 'TEST NFT - Brutal Propaganda #000',
    description: 'This is a test NFT from the automated minting system.',
    imagePath: testImagePath,
    metadata: {
      postUrl: 'https://digitalprophets.blog/test',
      date: new Date().toLocaleDateString('en-US'),
      edition: 0
    }
  };
  
  try {
    const result = await mintNFT(testData);
    console.log('\n✅ NFT minted successfully:');
    console.log('Token ID:', result.tokenId);
    console.log('OpenSea:', result.url);
    console.log('Transaction:', result.transactionHash);
    
    // Cleanup
    fs.unlinkSync(testImagePath);
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Allow direct execution for testing
if (import.meta.url === `file://${process.argv[1]}`) {
  testMinter();
}
