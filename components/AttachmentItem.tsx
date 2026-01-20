
import React from 'react';
import { 
  FileImage, 
  Video, 
  Link as LinkIcon, 
  FileSpreadsheet, 
  FileText,
  Download,
  Trash2,
  ExternalLink
} from 'lucide-react';
import { Attachment, AttachmentType } from '../types';
import { formatFileSize } from '../utils';

interface AttachmentItemProps {
  attachment: Attachment;
  onDelete: (id: string) => void;
  onAnalyze?: (id: string) => void;
}

const AttachmentItem: React.FC<AttachmentItemProps> = ({ attachment, onDelete, onAnalyze }) => {
  const getIcon = () => {
    switch (attachment.type) {
      case AttachmentType.IMAGE: return <FileImage className="text-blue-500" size={24} />;
      case AttachmentType.VIDEO: return <Video className="text-purple-500" size={24} />;
      case AttachmentType.LINK: return <LinkIcon className="text-indigo-500" size={24} />;
      case AttachmentType.EXCEL: return <FileSpreadsheet className="text-emerald-500" size={24} />;
      default: return <FileText className="text-slate-500" size={24} />;
    }
  };

  return (
    <div className="group flex items-center justify-between p-3 bg-white border border-slate-200 rounded-xl hover:border-indigo-300 hover:shadow-md transition-all">
      <div className="flex items-center gap-4 flex-1 min-w-0">
        <div className="w-12 h-12 bg-slate-50 rounded-lg flex items-center justify-center shrink-0">
          {getIcon()}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-slate-800 truncate" title={attachment.name}>
            {attachment.name}
          </p>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 bg-slate-100 text-slate-500 rounded">
              {attachment.type}
            </span>
            <span className="text-[11px] text-slate-400 font-medium">
              {formatFileSize(attachment.size)}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        {attachment.type === AttachmentType.EXCEL && onAnalyze && (
          <button 
            onClick={() => onAnalyze(attachment.id)}
            className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
            title="Analyze with AI"
          >
            <span className="text-xs font-bold mr-1">AI</span>
          </button>
        )}
        <a 
          href={attachment.url} 
          target="_blank" 
          rel="noopener noreferrer"
          className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
        >
          {attachment.type === AttachmentType.LINK ? <ExternalLink size={18} /> : <Download size={18} />}
        </a>
        <button 
          onClick={() => onDelete(attachment.id)}
          className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
        >
          <Trash2 size={18} />
        </button>
      </div>
    </div>
  );
};

export default AttachmentItem;
