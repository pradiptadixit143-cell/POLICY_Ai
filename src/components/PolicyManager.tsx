import React, { useState, useRef } from 'react';
import { FileText, Download, Upload, Eye, X, Loader2 } from 'lucide-react';
import { Policy, Attachment } from '../types';
import { extractPolicyText } from '../services/gemini';
import { motion, AnimatePresence } from 'motion/react';

interface PolicyManagerProps {
  policy: Policy | null;
  onPolicyUpdate: (policy: Policy) => void;
}

export default function PolicyManager({ policy, onPolicyUpdate }: PolicyManagerProps) {
  const [isViewing, setIsViewing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 50MB limit for Gemini API
    if (file.size > 50 * 1024 * 1024) {
      alert(`File "${file.name}" is too large. Maximum size is 50MB.`);
      return;
    }

    setIsUploading(true);
    
    const readFileAsBase64 = (file: File): Promise<string> => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const base64 = (reader.result as string).split(',')[1];
          resolve(base64);
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    };

    try {
      const base64 = await readFileAsBase64(file);
      const attachment: Attachment = {
        type: file.type.includes('pdf') ? 'pdf' : 'image',
        url: URL.createObjectURL(file),
        base64,
        name: file.name,
        mimeType: file.type
      };

      const extractedText = await extractPolicyText(attachment);
      
      if (!extractedText) {
        throw new Error("No text could be extracted from this document.");
      }

      onPolicyUpdate({
        content: extractedText,
        fileName: file.name,
        lastUpdated: Date.now()
      });
    } catch (error: any) {
      console.error("Error uploading policy:", error);
      alert(error.message || "Failed to process the policy document. Please try again with a clearer image or a standard PDF.");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const downloadPolicy = () => {
    if (!policy) return;
    const blob = new Blob([policy.content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `policy_${policy.fileName}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={() => setIsViewing(true)}
        disabled={!policy}
        className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        <Eye size={16} />
        View Policy
      </button>

      <button
        onClick={downloadPolicy}
        disabled={!policy}
        className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        <Download size={16} />
        Download
      </button>

      <button
        onClick={() => fileInputRef.current?.click()}
        disabled={isUploading}
        className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
      >
        {isUploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
        {policy ? 'Update Policy' : 'Attach Policy'}
      </button>

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*,application/pdf"
        className="hidden"
      />

      <AnimatePresence>
        {isViewing && policy && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-4xl max-h-[80vh] bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col"
            >
              <div className="flex items-center justify-between p-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <FileText className="text-blue-600" />
                  <h2 className="font-semibold text-slate-800">Current Policy: {policy.fileName}</h2>
                </div>
                <button
                  onClick={() => setIsViewing(false)}
                  className="p-1 hover:bg-slate-100 rounded-full transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="p-6 overflow-y-auto bg-slate-50 flex-1">
                <div className="prose prose-slate max-w-none">
                  <pre className="whitespace-pre-wrap font-sans text-slate-700">
                    {policy.content}
                  </pre>
                </div>
              </div>
              <div className="p-4 border-t border-slate-100 bg-white flex justify-end">
                <button
                  onClick={() => setIsViewing(false)}
                  className="px-4 py-2 text-sm font-medium text-white bg-slate-800 rounded-lg hover:bg-slate-900 transition-colors"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
