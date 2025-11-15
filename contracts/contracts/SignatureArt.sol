// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {FHE, euint32, euint8, euint16, externalEuint32, externalEuint8, externalEuint16} from "@fhevm/solidity/lib/FHE.sol";
import {ZamaEthereumConfig} from "@fhevm/solidity/config/ZamaConfig.sol";
import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/// @title Signature Art DApp
/// @notice A platform that converts encrypted signature data into unique abstract art NFTs using FHEVM
contract SignatureArt is ZamaEthereumConfig, ERC721URIStorage, Ownable {
    uint256 private _tokenIds;
    
    // Mapping from token ID to encrypted signature hash
    mapping(uint256 => bytes32) private _encryptedSignatureHashes;
    
    // Mapping from token ID to art parameters (encrypted)
    mapping(uint256 => ArtParams) private _artParams;
    
    // Mapping from token ID to generation timestamp
    mapping(uint256 => uint256) private _generationTime;
    
    // Art parameters structure (encrypted)
    struct ArtParams {
        euint8 colorR;      // Red component (0-255)
        euint8 colorG;      // Green component (0-255)
        euint8 colorB;      // Blue component (0-255)
        euint16 angle;      // Rotation angle (0-359)
        euint32 density;    // Line density
        euint8 pattern;     // Pattern type (0-7)
    }
    
    event ArtGenerated(uint256 indexed tokenId, address indexed owner, bytes32 encryptedSignatureHash);
    
    constructor() ERC721("Signature Art", "SIGART") Ownable(msg.sender) {}
    
    /// @notice Upload encrypted signature and generate art NFT
    /// @param encryptedSignature The encrypted signature data (euint32)
    /// @param inputProof The input proof for the encrypted signature
    /// @param signatureHash The hash of the original signature (for verification, not encrypted)
    function uploadSignatureAndGenerateArt(
        externalEuint32 encryptedSignature,
        bytes calldata inputProof,
        bytes32 signatureHash
    ) external {
        // Convert external encrypted input to internal euint32
        euint32 encSig = FHE.fromExternal(encryptedSignature, inputProof);
        
        // Grant permissions for the encrypted signature
        FHE.allowThis(encSig);
        FHE.allow(encSig, msg.sender);
        
        // Generate art parameters from encrypted signature using FHE operations
        ArtParams memory params = _generateArtParams(encSig);
        
        // Mint new NFT
        _tokenIds++;
        uint256 newTokenId = _tokenIds;
        
        // Store encrypted signature hash
        _encryptedSignatureHashes[newTokenId] = signatureHash;
        
        // Store art parameters (encrypted)
        _artParams[newTokenId] = params;

        // Ensure ACL is set on the stored ciphertexts (not just the in-memory copies)
        ArtParams storage p = _artParams[newTokenId];
        FHE.allowThis(p.colorR);
        FHE.allowThis(p.colorG);
        FHE.allowThis(p.colorB);
        FHE.allowThis(p.angle);
        FHE.allowThis(p.density);
        FHE.allowThis(p.pattern);

        // Grant token minter read permissions immediately
        FHE.allow(p.colorR, msg.sender);
        FHE.allow(p.colorG, msg.sender);
        FHE.allow(p.colorB, msg.sender);
        FHE.allow(p.angle, msg.sender);
        FHE.allow(p.density, msg.sender);
        FHE.allow(p.pattern, msg.sender);
        
        // Store generation time
        _generationTime[newTokenId] = block.timestamp;
        
        // Mint NFT to the caller
        _safeMint(msg.sender, newTokenId);
        
        // Set token URI (placeholder, can be updated later)
        string memory tokenURI = string(abi.encodePacked("https://signature-art.example.com/token/", _toString(newTokenId)));
        _setTokenURI(newTokenId, tokenURI);
        
        emit ArtGenerated(newTokenId, msg.sender, signatureHash);
    }
    
    /// @notice Generate art parameters from encrypted signature using FHE operations
    /// @param encSig The encrypted signature value
    /// @return params The generated art parameters (encrypted)
    function _generateArtParams(euint32 encSig) internal returns (ArtParams memory params) {
        // Use FHE operations to compute art parameters from encrypted signature
        // These operations preserve privacy while generating unique art
        // All computations are performed on encrypted data without decryption
        
        // Generate random components for color variation
        euint32 random1 = FHE.randEuint32();
        euint32 random2 = FHE.randEuint32();
        euint32 random3 = FHE.randEuint32();
        
        // Compute color components by mixing signature with random values
        // Use XOR and modulo operations to create unique colors
        euint32 colorMix1 = FHE.xor(encSig, random1);
        euint32 colorMix2 = FHE.xor(encSig, random2);
        euint32 colorMix3 = FHE.xor(encSig, random3);
        
        // Extract color components (0-255) using modulo
        params.colorR = FHE.asEuint8(FHE.rem(colorMix1, 256));
        params.colorG = FHE.asEuint8(FHE.rem(colorMix2, 256));
        params.colorB = FHE.asEuint8(FHE.rem(colorMix3, 256));
        
        // Compute rotation angle (0-359 degrees)
        euint32 angleMix = FHE.xor(encSig, random1);
        params.angle = FHE.asEuint16(FHE.rem(angleMix, 360));
        
        // Compute line density (based on signature value)
        euint32 densityMix = FHE.add(encSig, random2);
        params.density = FHE.rem(densityMix, 1000);
        
        // Compute pattern type (0-7)
        euint32 patternMix = FHE.xor(encSig, random3);
        params.pattern = FHE.asEuint8(FHE.rem(patternMix, 8));
        
        // Grant contract permission to access these encrypted values
        // This is required before the contract can call FHE.allow() to grant user permissions
        FHE.allowThis(params.colorR);
        FHE.allowThis(params.colorG);
        FHE.allowThis(params.colorB);
        FHE.allowThis(params.angle);
        FHE.allowThis(params.density);
        FHE.allowThis(params.pattern);
    }
    
    /// @notice Get encrypted art parameters for a token (requires ACL permission)
    /// @param tokenId The token ID
    /// @return params The encrypted art parameters
    function getArtParams(uint256 tokenId) external returns (ArtParams memory params) {
        require(_ownerOf(tokenId) != address(0), "Token does not exist");
        ArtParams storage p = _artParams[tokenId];
        
        // Grant permission to caller if they own the token
        if (msg.sender == ownerOf(tokenId)) {
            FHE.allow(p.colorR, msg.sender);
            FHE.allow(p.colorG, msg.sender);
            FHE.allow(p.colorB, msg.sender);
            FHE.allow(p.angle, msg.sender);
            FHE.allow(p.density, msg.sender);
            FHE.allow(p.pattern, msg.sender);
        }

        params = p;
    }
    
    /// @notice Get encrypted signature hash for a token
    /// @param tokenId The token ID
    /// @return The encrypted signature hash
    function getEncryptedSignatureHash(uint256 tokenId) external view returns (bytes32) {
        require(_ownerOf(tokenId) != address(0), "Token does not exist");
        return _encryptedSignatureHashes[tokenId];
    }
    
    /// @notice Get generation time for a token
    /// @param tokenId The token ID
    /// @return The generation timestamp
    function getGenerationTime(uint256 tokenId) external view returns (uint256) {
        require(_ownerOf(tokenId) != address(0), "Token does not exist");
        return _generationTime[tokenId];
    }
    
    /// @notice Get total number of tokens minted
    /// @return The total supply
    function totalSupply() external view returns (uint256) {
        return _tokenIds;
    }
    
    /// @notice Helper function to convert uint256 to string
    function _toString(uint256 value) internal pure returns (string memory) {
        if (value == 0) {
            return "0";
        }
        uint256 temp = value;
        uint256 digits;
        while (temp != 0) {
            digits++;
            temp /= 10;
        }
        bytes memory buffer = new bytes(digits);
        while (value != 0) {
            digits -= 1;
            buffer[digits] = bytes1(uint8(48 + uint256(value % 10)));
            value /= 10;
        }
        return string(buffer);
    }
}

