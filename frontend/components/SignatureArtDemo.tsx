"use client";

import { useInMemoryStorage } from "@/hooks/useInMemoryStorage";
import { useMetaMaskEthersSigner } from "@/hooks/metamask/useMetaMaskEthersSigner";
import { useFhevm } from "@/fhevm/useFhevm";
import { useSignatureArt } from "@/hooks/useSignatureArt";
import { useState } from "react";
import { ArtCanvas } from "@/components/ArtCanvas";

export const SignatureArtDemo = () => {
  const { storage: fhevmDecryptionSignatureStorage } = useInMemoryStorage();

  const {
    provider,
    chainId,
    accounts,
    isConnected,
    ethersSigner,
    ethersReadonlyProvider,
    sameChain,
    sameSigner,
    connect,
  } = useMetaMaskEthersSigner();

  const { instance: fhevmInstance, status: fhevmStatus, error: fhevmError } = useFhevm({
    provider,
    chainId,
    initialMockChains: { 31337: "http://localhost:8545" },
    enabled: true,
  });

  const signatureArt = useSignatureArt({
    instance: fhevmInstance,
    fhevmDecryptionSignatureStorage,
    eip1193Provider: provider,
    chainId,
    ethersSigner,
    ethersReadonlyProvider,
    sameChain,
    sameSigner,
  });

  const [signatureInput, setSignatureInput] = useState<string>("");

  if (!isConnected) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <button
          onClick={connect}
          disabled={isConnected}
          className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-400 disabled:text-gray-200 font-semibold"
        >
          <span className="text-xl">Connect to MetaMask</span>
        </button>
      </div>
    );
  }

  if (fhevmStatus === "loading") {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <p className="text-xl text-gray-900 dark:text-gray-100">Loading FHEVM...</p>
      </div>
    );
  }

  if (fhevmStatus === "error" || !fhevmInstance) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <p className="text-xl text-red-600 dark:text-red-400 font-semibold">FHEVM Error: {fhevmError?.message}</p>
      </div>
    );
  }

  // Only show deployment warning if chainId is defined and contract is not deployed
  if (chainId !== undefined && !signatureArt.isDeployed) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <p className="text-xl text-gray-900 dark:text-gray-100 font-semibold">Contract not deployed on this network</p>
        <p className="text-sm text-gray-700 dark:text-gray-300 mt-2">Chain ID: {chainId}</p>
      </div>
    );
  }

  const handleUpload = () => {
    if (signatureInput.trim()) {
      signatureArt.uploadSignature(signatureInput);
      setSignatureInput("");
    }
  };

  // Render art preview with decrypted parameters

  const renderArtPreview = (params: { colorR: bigint | string; colorG: bigint | string; colorB: bigint | string; angle: bigint | string; density: bigint | string; pattern: bigint | string }) => {
    const r = Number(params.colorR);
    const g = Number(params.colorG);
    const b = Number(params.colorB);
    const angle = Number(params.angle);
    const density = Number(params.density);
    const pattern = Number(params.pattern);

    return (
      <div className="flex flex-col gap-2">
        <div className="w-full rounded-lg border-2 border-gray-300 dark:border-gray-600 overflow-hidden bg-gray-100 dark:bg-gray-800">
          <ArtCanvas params={params} width={256} height={256} className="w-full h-auto" />
        </div>
        <div className="p-2 text-xs text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-700 rounded">
          <p><span className="font-semibold">R:</span> {r}, <span className="font-semibold">G:</span> {g}, <span className="font-semibold">B:</span> {b}</p>
          <p><span className="font-semibold">Angle:</span> {angle}° | <span className="font-semibold">Density:</span> {density} | <span className="font-semibold">Pattern:</span> {pattern}</p>
        </div>
      </div>
    );
  };

  return (
    <div className="grid w-full gap-4 p-8">
      <div className="col-span-full mx-20 bg-black text-white p-5 rounded-lg">
        <h1 className="font-semibold text-3xl">
          Signature Art DApp
        </h1>
        <p className="text-sm text-gray-400 mt-2">
          Convert your encrypted signature into unique abstract art NFTs
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mx-20">
        <div className="bg-white dark:bg-gray-800 border-2 border-black dark:border-gray-600 rounded-lg p-6">
          <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-gray-100">Upload Signature</h2>
          <div className="space-y-4">
            <textarea
              value={signatureInput}
              onChange={(e) => setSignatureInput(e.target.value)}
              placeholder="Enter your signature or message..."
              className="w-full p-3 border-2 border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-700 placeholder-gray-500 dark:placeholder-gray-400"
              rows={4}
            />
            <button
              onClick={handleUpload}
              disabled={!signatureInput.trim() || signatureArt.isUploading}
              className="w-full px-4 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-400 disabled:text-gray-200 font-semibold"
            >
              {signatureArt.isUploading ? "Uploading..." : "Upload & Generate Art"}
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 border-2 border-black dark:border-gray-600 rounded-lg p-6">
          <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-gray-100">Statistics</h2>
          <div className="space-y-2 text-gray-900 dark:text-gray-100">
            <p>
              <span className="font-semibold">Total Supply:</span>{" "}
              {signatureArt.totalSupply?.toString() || "Loading..."}
            </p>
            <p>
              <span className="font-semibold">Contract:</span>{" "}
              <span className="font-mono text-sm text-gray-700 dark:text-gray-300">
                {signatureArt.contractAddress || "Not deployed"}
              </span>
            </p>
            <p>
              <span className="font-semibold">Chain ID:</span> {chainId}
            </p>
          </div>
        </div>
      </div>

      {signatureArt.message && (
        <div className="col-span-full mx-20 p-4 rounded-lg bg-yellow-100 dark:bg-yellow-900 border-2 border-yellow-400 dark:border-yellow-600">
          <p className="font-semibold text-yellow-900 dark:text-yellow-100">Status: {signatureArt.message}</p>
        </div>
      )}

      <div className="col-span-full mx-20 bg-white dark:bg-gray-800 border-2 border-black dark:border-gray-600 rounded-lg p-6">
        <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-gray-100">Your Art Collection</h2>
        {signatureArt.userTokens.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {signatureArt.userTokens.map((tokenId) => {
              const params = signatureArt.artParams.get(tokenId);
              const isDecrypting = signatureArt.isDecrypting.get(tokenId) || false;
              const isDecrypted = params !== undefined;

              return (
                <div key={tokenId.toString()} className="border-2 border-gray-300 dark:border-gray-600 rounded-lg p-4 bg-gray-50 dark:bg-gray-700">
                  <div className="flex justify-between items-center mb-3">
                    <p className="font-semibold text-gray-900 dark:text-gray-100 text-lg">Token #{tokenId.toString()}</p>
                    {!isDecrypted && (
                      <button
                        onClick={() => signatureArt.decryptArtParams(tokenId)}
                        disabled={isDecrypting}
                        className="px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 disabled:bg-gray-400 disabled:text-gray-200 font-semibold"
                      >
                        {isDecrypting ? "Decrypting..." : "Decrypt"}
                      </button>
                    )}
                  </div>
                  {isDecrypted ? (
                    renderArtPreview(params)
                  ) : (
                    <div className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-gray-400 dark:border-gray-500 rounded-lg bg-gray-100 dark:bg-gray-800">
                      <div className="w-32 h-32 bg-gray-300 dark:bg-gray-600 rounded-lg mb-4 flex items-center justify-center">
                        <span className="text-gray-500 dark:text-gray-400 text-4xl">?</span>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
                        Art parameters encrypted
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-500 text-center mt-1">
                        Click "Decrypt" to view
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center p-12 border-2 border-dashed border-gray-400 dark:border-gray-500 rounded-lg bg-gray-50 dark:bg-gray-700">
            <p className="text-gray-600 dark:text-gray-400 text-center">
              No art generated yet. Upload a signature to create your first NFT!
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

