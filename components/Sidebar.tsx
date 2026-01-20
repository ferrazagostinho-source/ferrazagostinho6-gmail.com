
import React from 'react';
import { 
  LayoutDashboard, 
  Calendar, 
  Settings, 
  Plus, 
  Cloud, 
  CloudOff,
  Search,
  Hash,
  Star
} from 'lucide-react';
import { MeetingNote } from '../types';

interface SidebarProps {
  notes: MeetingNote[];
  activeNoteId: string | null;
  onSelectNote: (id: string) => void;
  onNewNote: () => void;
  isDriveConnected: boolean;
  onConnectDrive: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  notes, 
  activeNoteId, 
  onSelectNote, 
  onNewNote, 
  isDriveConnected,
  onConnectDrive
}) => {
  return (
    <div className="w-80 h-screen bg-slate-900 text-slate-300 flex flex-col border-r border-slate-800">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
            <LayoutDashboard size={24} />
          </div>
          <h1 className="text-xl font-bold text-white tracking-tight">OmniNote AI</h1>
        </div>

        <button 
          onClick={onNewNote}
          className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 transition-colors text-white rounded-xl flex items-center justify-center gap-2 font-medium shadow-lg shadow-indigo-500/20"
        >
          <Plus size={20} />
          New Meeting
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 space-y-6">
        <div>
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-2 mb-3">Navigation</h3>
          <nav className="space-y-1">
            <button className="w-full flex items-center gap-3 px-3 py-2 text-slate-100 bg-slate-800/50 rounded-lg">
              <Calendar size={18} />
              Recent Meetings
            </button>
            <button className="w-full flex items-center gap-3 px-3 py-2 hover:bg-slate-800 hover:text-white transition-colors rounded-lg">
              <Star size={18} />
              Starred
            </button>
            <button className="w-full flex items-center gap-3 px-3 py-2 hover:bg-slate-800 hover:text-white transition-colors rounded-lg">
              <Hash size={18} />
              Tags
            </button>
          </nav>
        </div>

        <div>
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-2 mb-3">Your Notes</h3>
          <div className="space-y-1">
            {notes.map(note => (
              <button
                key={note.id}
                onClick={() => onSelectNote(note.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg transition-all truncate group ${
                  activeNoteId === note.id 
                    ? 'bg-slate-800 text-white border-l-4 border-indigo-500 pl-2' 
                    : 'hover:bg-slate-800/50 text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="font-medium text-sm mb-0.5">{note.title || 'Untitled Meeting'}</div>
                <div className="text-[10px] opacity-60 flex items-center gap-2">
                  {new Date(note.date).toLocaleDateString()}
                  {note.isSynced && <Cloud size={10} className="text-emerald-400" />}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="p-4 border-t border-slate-800">
        <button 
          onClick={onConnectDrive}
          className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all ${
            isDriveConnected 
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
              : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:bg-slate-800'
          }`}
        >
          <div className="flex items-center gap-3">
            {isDriveConnected ? <Cloud size={18} /> : <CloudOff size={18} />}
            <span className="text-xs font-medium">Google Drive</span>
          </div>
          <span className="text-[10px] font-bold uppercase">
            {isDriveConnected ? 'Synced' : 'Connect'}
          </span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
