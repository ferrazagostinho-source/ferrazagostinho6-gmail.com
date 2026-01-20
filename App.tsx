
import React, { useState, useEffect, useRef } from 'react';
import { 
  Plus, 
  Send, 
  Paperclip, 
  Sparkles, 
  Save, 
  Trash2, 
  Image as ImageIcon, 
  Video, 
  Table, 
  Link as LinkIcon,
  Search,
  CheckCircle2,
  BrainCircuit,
  X
} from 'lucide-react';
import Sidebar from './components/Sidebar';
import AttachmentItem from './components/AttachmentItem';
import { MeetingNote, Attachment, AttachmentType, GeminiAnalysis } from './types';
import { generateId, fileToBase64 } from './utils';
import { analyzeMeeting, analyzeExcelData } from './services/geminiService';
import * as XLSX from 'xlsx';

const App: React.FC = () => {
  const [notes, setNotes] = useState<MeetingNote[]>([]);
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [isDriveConnected, setIsDriveConnected] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<GeminiAnalysis | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const activeNote = notes.find(n => n.id === activeNoteId);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('omninote_data');
    if (saved) {
      const parsed = JSON.parse(saved);
      setNotes(parsed);
      if (parsed.length > 0) setActiveNoteId(parsed[0].id);
    }
  }, []);

  // Save to local storage on change
  useEffect(() => {
    localStorage.setItem('omninote_data', JSON.stringify(notes));
  }, [notes]);

  const handleNewNote = () => {
    const newNote: MeetingNote = {
      id: generateId(),
      title: 'New Meeting',
      date: new Date().toISOString(),
      content: '',
      attachments: [],
      tags: [],
      isSynced: false
    };
    setNotes([newNote, ...notes]);
    setActiveNoteId(newNote.id);
    setAnalysisResult(null);
  };

  const updateActiveNote = (updates: Partial<MeetingNote>) => {
    setNotes(prev => prev.map(n => n.id === activeNoteId ? { ...n, ...updates } : n));
  };

  const handleDeleteNote = () => {
    if (!activeNoteId) return;
    setNotes(prev => prev.filter(n => n.id !== activeNoteId));
    setActiveNoteId(notes[0]?.id || null);
    setAnalysisResult(null);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || !activeNote) return;

    const newAttachments: Attachment[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      let type = AttachmentType.DOCUMENT;
      let data = null;

      if (file.type.startsWith('image/')) type = AttachmentType.IMAGE;
      else if (file.type.startsWith('video/')) type = AttachmentType.VIDEO;
      else if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls') || file.name.endsWith('.csv')) {
        type = AttachmentType.EXCEL;
        // Parse Excel for data analysis
        const buffer = await file.arrayBuffer();
        const workbook = XLSX.read(buffer);
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        data = XLSX.utils.sheet_to_json(worksheet);
      }

      newAttachments.push({
        id: generateId(),
        name: file.name,
        type,
        size: file.size,
        url: URL.createObjectURL(file), // Local preview URL
        data,
        mimeType: file.type
      });
    }

    updateActiveNote({ attachments: [...activeNote.attachments, ...newAttachments] });
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleAddLink = () => {
    const url = prompt('Enter website URL:');
    if (url && activeNote) {
      const newLink: Attachment = {
        id: generateId(),
        name: url.replace(/(^\w+:|^)\/\//, ''),
        type: AttachmentType.LINK,
        url,
        size: 0
      };
      // FIX: Wrapped newLink in an array before spreading to avoid iterator error.
      updateActiveNote({ attachments: [...activeNote.attachments, newLink] });
    }
  };

  const handleAIDeepAnalyze = async () => {
    if (!activeNote) return;
    setIsAnalyzing(true);
    try {
      const result = await analyzeMeeting(activeNote.content, activeNote.attachments);
      setAnalysisResult(result);
    } catch (err) {
      console.error(err);
      alert("AI Analysis failed. Check your API Key.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAnalyzeExcel = async (attachmentId: string) => {
    const att = activeNote?.attachments.find(a => a.id === attachmentId);
    if (!att || !att.data) return;

    setIsAnalyzing(true);
    try {
      const insight = await analyzeExcelData(JSON.stringify(att.data));
      alert(`AI Insights for ${att.name}:\n\n${insight}`);
    } catch (err) {
      console.error(err);
      alert("Excel Analysis failed.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const toggleDriveConnection = async () => {
    // Check for AI Studio key selection wrapper if needed
    // In this app, we simulate the Drive sync
    setIsDriveConnected(!isDriveConnected);
    if (!isDriveConnected) {
      alert("Simulated Google Drive integration enabled. Your notes will be synced automatically.");
    }
  };

  const filteredNotes = notes.filter(n => 
    n.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    n.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex h-screen bg-white">
      <Sidebar 
        notes={filteredNotes} 
        activeNoteId={activeNoteId} 
        onSelectNote={(id) => { setActiveNoteId(id); setAnalysisResult(null); }}
        onNewNote={handleNewNote}
        isDriveConnected={isDriveConnected}
        onConnectDrive={toggleDriveConnection}
      />

      <main className="flex-1 flex flex-col min-w-0 bg-slate-50">
        {activeNote ? (
          <>
            {/* Toolbar */}
            <header className="h-16 border-b border-slate-200 bg-white flex items-center justify-between px-8 sticky top-0 z-10">
              <div className="flex-1 flex items-center gap-4">
                <div className="relative max-w-md w-full">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input 
                    type="text" 
                    placeholder="Search your notes..." 
                    className="w-full pl-10 pr-4 py-2 bg-slate-100 border-none rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button 
                  onClick={handleAIDeepAnalyze}
                  disabled={isAnalyzing}
                  className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white text-sm font-semibold rounded-lg shadow-md disabled:opacity-50 transition-all"
                >
                  {isAnalyzing ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <Sparkles size={16} />
                  )}
                  {isAnalyzing ? 'Analyzing...' : 'Analyze with AI'}
                </button>
                <button 
                  onClick={handleDeleteNote}
                  className="p-2 text-slate-400 hover:text-rose-500 transition-colors"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            </header>

            {/* Editor Content */}
            <div className="flex-1 overflow-y-auto px-8 py-10 space-y-10">
              {/* Note Header */}
              <div className="max-w-4xl mx-auto space-y-4">
                <input 
                  type="text" 
                  value={activeNote.title}
                  onChange={(e) => updateActiveNote({ title: e.target.value })}
                  placeholder="Meeting Title"
                  className="w-full text-4xl font-extrabold bg-transparent border-none outline-none placeholder:text-slate-300 tracking-tight"
                />
                <div className="flex items-center gap-4 text-sm text-slate-500 font-medium">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 size={14} className="text-emerald-500" />
                    {new Date(activeNote.date).toLocaleString()}
                  </div>
                  {isDriveConnected && (
                    <div className="flex items-center gap-1.5 px-2 py-0.5 bg-emerald-50 text-emerald-600 rounded-full text-[10px] uppercase font-bold">
                      Synced to Drive
                    </div>
                  )}
                </div>
              </div>

              {/* Main Content Area */}
              <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-10">
                <div className="lg:col-span-2 space-y-8">
                  <div className="bg-white rounded-2xl shadow-sm border border-slate-200 min-h-[500px] flex flex-col">
                    <div className="p-4 border-b border-slate-100 flex items-center gap-2">
                       <button onClick={() => fileInputRef.current?.click()} className="p-2 hover:bg-slate-50 rounded-lg text-slate-500 transition-colors" title="Attach Files">
                         <Paperclip size={20} />
                       </button>
                       <button onClick={handleAddLink} className="p-2 hover:bg-slate-50 rounded-lg text-slate-500 transition-colors" title="Add Link">
                         <LinkIcon size={20} />
                       </button>
                    </div>
                    <textarea 
                      value={activeNote.content}
                      onChange={(e) => updateActiveNote({ content: e.target.value })}
                      placeholder="Start writing meeting minutes..."
                      className="flex-1 w-full p-8 text-lg text-slate-700 bg-transparent resize-none focus:outline-none placeholder:text-slate-300 leading-relaxed"
                    />
                  </div>

                  {/* AI Results Section */}
                  {analysisResult && (
                    <div className="bg-gradient-to-br from-indigo-50 to-white border border-indigo-100 rounded-2xl p-8 shadow-sm space-y-6 relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-4">
                        <BrainCircuit size={48} className="text-indigo-100" />
                      </div>
                      <div className="flex items-center gap-3">
                        <Sparkles className="text-indigo-600" size={24} />
                        <h2 className="text-xl font-bold text-slate-800">Gemini Insights</h2>
                        <button onClick={() => setAnalysisResult(null)} className="ml-auto text-slate-400 hover:text-slate-600">
                          <X size={20} />
                        </button>
                      </div>
                      
                      <div className="space-y-4 relative z-10">
                        <div>
                          <h4 className="text-xs font-bold text-indigo-500 uppercase tracking-widest mb-1">Summary</h4>
                          <p className="text-slate-600 leading-relaxed">{analysisResult.summary}</p>
                        </div>
                        <div className="grid md:grid-cols-2 gap-6">
                          <div>
                            <h4 className="text-xs font-bold text-emerald-500 uppercase tracking-widest mb-2">Action Items</h4>
                            <ul className="space-y-2">
                              {analysisResult.actionItems.map((item, i) => (
                                <li key={i} className="flex gap-2 text-sm text-slate-600">
                                  <span className="text-emerald-500 font-bold">•</span>
                                  {item}
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-amber-500 uppercase tracking-widest mb-2">Key Takeaways</h4>
                            <ul className="space-y-2">
                              {analysisResult.keyInsights.map((insight, i) => (
                                <li key={i} className="flex gap-2 text-sm text-slate-600">
                                  <span className="text-amber-500 font-bold">→</span>
                                  {insight}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Sidebar Column: Attachments */}
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Attachments</h3>
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      className="text-xs font-bold text-indigo-600 hover:text-indigo-700 uppercase"
                    >
                      Add Files
                    </button>
                  </div>

                  <div className="space-y-3">
                    {activeNote.attachments.length === 0 ? (
                      <div className="p-8 border-2 border-dashed border-slate-200 rounded-2xl text-center space-y-3">
                        <Paperclip className="mx-auto text-slate-300" size={32} />
                        <p className="text-sm text-slate-400 font-medium">No attachments yet</p>
                      </div>
                    ) : (
                      activeNote.attachments.map(att => (
                        <AttachmentItem 
                          key={att.id} 
                          attachment={att} 
                          onDelete={(id) => updateActiveNote({ 
                            attachments: activeNote.attachments.filter(a => a.id !== id) 
                          })}
                          onAnalyze={handleAnalyzeExcel}
                        />
                      ))
                    )}
                  </div>

                  <div className="p-6 bg-slate-900 rounded-2xl text-white space-y-4">
                    <h4 className="text-xs font-bold uppercase tracking-widest text-slate-500">Fast Upload</h4>
                    <div className="grid grid-cols-2 gap-2">
                      <button onClick={() => fileInputRef.current?.click()} className="flex flex-col items-center gap-2 p-3 bg-slate-800 rounded-xl hover:bg-slate-700 transition-colors">
                        <ImageIcon size={20} className="text-blue-400" />
                        <span className="text-[10px] font-bold">Images</span>
                      </button>
                      <button onClick={() => fileInputRef.current?.click()} className="flex flex-col items-center gap-2 p-3 bg-slate-800 rounded-xl hover:bg-slate-700 transition-colors">
                        <Video size={20} className="text-purple-400" />
                        <span className="text-[10px] font-bold">Videos</span>
                      </button>
                      <button onClick={() => fileInputRef.current?.click()} className="flex flex-col items-center gap-2 p-3 bg-slate-800 rounded-xl hover:bg-slate-700 transition-colors">
                        <Table size={20} className="text-emerald-400" />
                        <span className="text-[10px] font-bold">Excel</span>
                      </button>
                      <button onClick={handleAddLink} className="flex flex-col items-center gap-2 p-3 bg-slate-800 rounded-xl hover:bg-slate-700 transition-colors">
                        <LinkIcon size={20} className="text-indigo-400" />
                        <span className="text-[10px] font-bold">Links</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Hidden Input */}
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              multiple 
              onChange={handleFileUpload} 
              accept="image/*,video/*,.xlsx,.xls,.csv,.pdf,.doc,.docx"
            />
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-10 text-center space-y-6">
            <div className="w-24 h-24 bg-indigo-50 rounded-full flex items-center justify-center">
              <Plus size={40} className="text-indigo-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-800">No active meeting</h2>
              <p className="text-slate-500 max-w-sm mx-auto mt-2">
                Select a meeting from the sidebar or create a new one to start documenting your insights.
              </p>
            </div>
            <button 
              onClick={handleNewNote}
              className="px-6 py-3 bg-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/20 hover:bg-indigo-700 transition-all"
            >
              Start New Meeting
            </button>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
