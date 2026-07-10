import React, { useEffect, useState, useRef } from 'react';
import {
  FileUp,
  Download,
  Image as ImageIcon,
  FileText,
  File as FileIcon,
  Loader2,
  Paperclip,
} from 'lucide-react';
import { getSocket } from '../hooks/useSocket';
import api from '../services/api';

interface FileRecord {
  id: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  senderName: string;
  createdAt: string;
}

export const FileSharePanel: React.FC<{ roomId: string; onAddToast: (msg: string, type: 'success' | 'error' | 'info') => void }> = ({
  roomId,
  onAddToast,
}) => {
  const socket = getSocket();

  const [files, setFiles] = useState<FileRecord[]>([]);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load files shared in this meeting room
  useEffect(() => {
    fetchFiles();

    // Socket listener for new files
    socket.on('file-uploaded', (fileData: FileRecord) => {
      setFiles((prev) => [...prev, fileData]);
      onAddToast(`New file uploaded: ${fileData.fileName} by ${fileData.senderName}`, 'success');
    });

    return () => {
      socket.off('file-uploaded');
    };
  }, [roomId, socket]);

  const fetchFiles = async () => {
    try {
      const response = await api.get(`/files/meeting/${roomId}`);
      if (response.data.success) {
        setFiles(response.data.files);
      }
    } catch (err) {
      console.error('Failed to load shared files:', err);
    }
  };

  // Upload handler
  const handleUploadFile = async (file: File) => {
    if (!file) return;

    // 50MB Size validation
    if (file.size > 50 * 1024 * 1024) {
      onAddToast('File size exceeds 50MB limit.', 'error');
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('meetingId', roomId);

    try {
      const response = await api.post('/files/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data.success) {
        const uploadedFile = response.data.file;
        setFiles((prev) => [...prev, uploadedFile]);
        onAddToast(`Uploaded ${file.name} successfully`, 'success');

        // Broadcast notification to other room members via Socket
        socket.emit('file-uploaded', uploadedFile);
      }
    } catch (err: any) {
      console.error(err);
      onAddToast(err.response?.data?.message || 'File upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  // Drag and drop event handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleUploadFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleUploadFile(e.target.files[0]);
    }
  };

  // Programmatic file downloader for JWT-secured endpoint
  const handleDownloadFile = async (fileId: string, fileName: string) => {
    try {
      const response = await api.get(`/files/download/${fileId}`, {
        responseType: 'blob', // Fetch binary payload
      });

      // Create browser anchor download trigger
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
    } catch (err) {
      onAddToast('Failed to download file.', 'error');
    }
  };

  // Icon mapping helper
  const getFileIcon = (mime: string) => {
    if (mime.startsWith('image/')) return <ImageIcon className="w-5 h-5 text-blue-400" />;
    if (mime.includes('pdf') || mime.includes('word') || mime.includes('text')) return <FileText className="w-5 h-5 text-rose-400" />;
    return <FileIcon className="w-5 h-5 text-slate-400" />;
  };

  // Size formatter helper
  const formatBytes = (bytes: number, decimals = 2) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  };

  return (
    <div className="flex flex-col h-full bg-dark-800 border border-slate-800 rounded-2xl overflow-hidden glass">
      {/* Title */}
      <div className="flex items-center gap-2 p-4 border-b border-slate-800 bg-dark-800/60">
        <Paperclip className="w-5 h-5 text-blue-400" />
        <span className="font-bold text-white text-sm">Shared Files</span>
      </div>

      {/* Drag & Drop Upload Zone */}
      <div className="p-4 border-b border-slate-800/60">
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors duration-200 ${
            dragActive
              ? 'border-blue-500 bg-blue-500/5'
              : 'border-slate-700/80 hover:border-blue-500/40 hover:bg-slate-800/40'
          }`}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
          />
          {uploading ? (
            <div className="flex flex-col items-center gap-2 text-slate-400">
              <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
              <span className="text-xs font-semibold">Uploading file (Max 50MB)...</span>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 text-slate-400">
              <FileUp className="w-8 h-8 text-slate-500" />
              <span className="text-xs font-bold text-slate-300">Drag & Drop file here</span>
              <span className="text-[10px]">or click to browse local files</span>
            </div>
          )}
        </div>
      </div>

      {/* Files List */}
      <div className="flex-grow overflow-y-auto p-4 space-y-3">
        {files.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-500 py-10">
            <FileIcon className="w-8 h-8 mb-2 stroke-[1.5]" />
            <span className="text-xs font-semibold">No files shared yet</span>
          </div>
        ) : (
          files.map((file) => (
            <div
              key={file.id}
              className="p-3 rounded-xl bg-slate-800/40 border border-slate-800/80 flex items-center justify-between hover:bg-slate-800/70 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0 pr-2">
                <div className="p-2 bg-dark-900 rounded-lg shrink-0">
                  {getFileIcon(file.mimeType)}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-200 truncate" title={file.fileName}>
                    {file.fileName}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5 flex flex-wrap gap-x-2">
                    <span>{formatBytes(file.fileSize)}</span>
                    <span>&bull;</span>
                    <span className="truncate max-w-[80px]" title={file.senderName}>by {file.senderName}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => handleDownloadFile(file.id, file.fileName)}
                title="Download"
                className="p-2 rounded-lg bg-dark-900 hover:bg-blue-600 hover:text-white text-slate-400 border border-slate-700/40 transition-colors shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
export default FileSharePanel;
