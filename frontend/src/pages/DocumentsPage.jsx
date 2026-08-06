import React, { useState, useEffect } from "react";
import { 
  FileText, Upload, Trash2, RefreshCw, CheckCircle, 
  Database, Search, ZoomIn, ZoomOut, Maximize2, Award 
} from "lucide-react";
import { documentsAPI } from "../services/api";

export default function DocumentsPage() {
  const [documents, setDocuments] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [fileToUpload, setFileToUpload] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  // Galaxy states
  const [selectedNode, setSelectedNode] = useState(null);
  const [zoomScale, setZoomScale] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");

  const mockChunks = [
    { id: "chunk-1", filename: "NexusPricing.pdf", score: 0.96, text: "Starter plan is billed at $49/mo, offering 1 Telegram bot slot, SMTP inbox routing, and standard email ticketing support." },
    { id: "chunk-2", filename: "NexusPricing.pdf", score: 0.94, text: "Pro plan ($199/mo) includes unlimited Telegram bots, RAG vector catalogs, AI response supervisor audit layers, and 5,000 replies/mo." },
    { id: "chunk-3", filename: "FAQ_Refunds.txt", score: 0.91, text: "Customer refund requests are checked via human override if confidence scales fall under 70%, notifying support agents immediately." },
    { id: "chunk-4", filename: "FAQ_Refunds.txt", score: 0.89, text: "Standard refund validation takes 3-5 business days. Approved transaction logs are routed back through the Stripe API." },
    { id: "chunk-5", filename: "Company_Handbook.txt", score: 0.95, text: "Our multi-tenant workspace architecture allows Owners to invite Admins, Managers, and Sales Agents with configuring scopes." }
  ];

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    setIsLoading(true);
    try {
      const data = await documentsAPI.list();
      setDocuments(data);
    } catch (err) {
      console.error("Failed fetching documents:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files.length > 0) {
      setFileToUpload(e.target.files[0]);
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!fileToUpload) return;
    
    setIsUploading(true);
    try {
      await documentsAPI.upload(fileToUpload);
      alert("Document uploaded and chunk vectors indexed successfully into RAG knowledge base!");
      setFileToUpload(null);
      // Clear input
      document.getElementById("file-input").value = "";
      fetchDocuments();
    } catch (err) {
      console.error("Failed uploading document:", err);
      alert("Failed to upload document. Please ensure it is a valid text/pdf file.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteDoc = async (id) => {
    if (window.confirm("This will permanently purge this document from the vector knowledge base index. Proceed?")) {
      try {
        await documentsAPI.delete(id);
        fetchDocuments();
      } catch (err) {
        console.error("Failed deleting document:", err);
        alert("Failed to delete document.");
      }
    }
  };

  const handleZoom = (direction) => {
    setZoomScale(prev => {
      const next = direction === "in" ? prev + 0.15 : prev - 0.15;
      return Math.max(0.5, Math.min(2.0, next));
    });
  };

  // Filter chunks based on query
  const filteredChunks = mockChunks.filter(c => 
    c.text.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.filename.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8 text-left">
      
      {/* 3D-Lookalike Interactive Knowledge Galaxy Graph */}
      <div className="glass-card p-6 rounded-2xl border border-white/5 space-y-6 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative z-20">
          <div>
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">Celestial Knowledge Galaxy</h3>
            <p className="text-[10px] text-gray-500 font-light leading-none mt-1">
              Chunked PDF documents vectorized as interconnected nodes. Click nodes to preview RAG citations.
            </p>
          </div>
          
          <div className="flex items-center space-x-3 w-full sm:w-auto">
            {/* Search */}
            <div className="relative grow sm:max-w-xs">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search index chunks..."
                className="w-full bg-white/5 border border-white/10 rounded-xl px-9 py-1.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
              />
              <Search size={12} className="absolute left-3 top-2.5 text-gray-500" />
            </div>

            {/* Zoom triggers */}
            <div className="flex bg-white/5 border border-white/10 rounded-xl p-0.5 shrink-0">
              <button onClick={() => handleZoom("out")} className="p-1.5 hover:bg-white/5 rounded-lg text-gray-400 hover:text-white transition">
                <ZoomOut size={12} />
              </button>
              <button onClick={() => handleZoom("in")} className="p-1.5 hover:bg-white/5 rounded-lg text-gray-400 hover:text-white transition">
                <ZoomIn size={12} />
              </button>
            </div>
          </div>
        </div>

        {/* Space Grid Canvas */}
        <div className="h-64 rounded-xl bg-black/40 border border-white/5 relative overflow-hidden flex items-center justify-center">
          {/* Cyber grid lines */}
          <div className="absolute inset-0 bg-[radial-gradient(circle,rgba(168,85,247,0.03)_1px,transparent_1px)] bg-[size:1.5rem_1.5rem] pointer-events-none"></div>
          
          {/* Central Glowing Star */}
          <div className="absolute h-6 w-6 rounded-full bg-purple-600/30 border border-purple-500 flex items-center justify-center shadow-lg shadow-purple-500/50 animate-pulse z-10">
            <span className="h-2.5 w-2.5 rounded-full bg-white"></span>
          </div>

          {/* Orbiting Chunks Vector Map */}
          <div 
            className="w-full h-full relative transition-transform duration-300 flex items-center justify-center"
            style={{ transform: `scale(${zoomScale})` }}
          >
            {filteredChunks.map((chunk, idx) => {
              // Distribute nodes evenly in circles
              const radius = 90;
              const angle = (idx * (2 * Math.PI)) / filteredChunks.length;
              const x = Math.cos(angle) * radius;
              const y = Math.sin(angle) * radius;
              
              const isSelected = selectedNode?.id === chunk.id;

              return (
                <div key={chunk.id}>
                  {/* Connection Line */}
                  <svg className="absolute inset-0 w-full h-full pointer-events-none">
                    <line 
                      x1="50%" 
                      y1="50%" 
                      x2={`calc(50% + ${x}px)`} 
                      y2={`calc(50% + ${y}px)`} 
                      stroke={isSelected ? "rgba(6, 182, 212, 0.4)" : "rgba(255, 255, 255, 0.05)"} 
                      strokeDasharray={isSelected ? "2 2" : "none"}
                      strokeWidth={isSelected ? 1.5 : 0.5}
                      className={isSelected ? "animate-pulse" : ""}
                    />
                  </svg>

                  {/* Node Orb */}
                  <button
                    onClick={() => setSelectedNode(chunk)}
                    className={`absolute h-4.5 w-4.5 rounded-full border transition duration-300 flex items-center justify-center hover:scale-125 z-20 cursor-pointer ${
                      isSelected 
                        ? "bg-cyan-500 border-cyan-300 shadow-md shadow-cyan-500/55" 
                        : "bg-purple-950/40 border-purple-500/40 hover:border-purple-300"
                    }`}
                    style={{ 
                      left: `calc(50% - 9px + ${x}px)`, 
                      top: `calc(50% - 9px + ${y}px)` 
                    }}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${isSelected ? "bg-white" : "bg-purple-400"}`}></span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Node Citation Preview Box */}
        {selectedNode ? (
          <div className="p-4 rounded-xl bg-purple-950/10 border border-purple-500/20 text-xs text-left space-y-2 animate-fade-in relative z-20">
            <div className="flex justify-between items-center pb-2 border-b border-white/5">
              <span className="font-bold text-white uppercase text-[10px] tracking-wider flex items-center space-x-1.5">
                <Award size={12} className="text-cyan-400" />
                <span>RAG Chunk: {selectedNode.filename}</span>
              </span>
              <span className="text-[10px] text-cyan-400 font-bold">Similarity score: {selectedNode.score * 100}%</span>
            </div>
            <p className="text-gray-300 font-light leading-relaxed">"{selectedNode.text}"</p>
          </div>
        ) : (
          <div className="p-4 rounded-xl bg-white/2 border border-white/5 text-center text-xs text-gray-500 italic">
            Click any orbiting node in the galaxy to preview matching vector citations.
          </div>
        )}
      </div>

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* File Uploader */}
        <div className="glass-card p-6 rounded-2xl text-left space-y-4 h-fit">
          <div className="flex items-center space-x-2">
            <Upload size={16} className="text-purple-400" />
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">Index New Knowledge</h3>
          </div>
          
          <p className="text-[11px] text-gray-400 font-light leading-normal">
            Upload PDF or FAQ Text files. The AI Agent queries these documents to match customer queries.
          </p>

          <form onSubmit={handleUploadSubmit} className="space-y-4">
            <div className="border-2 border-dashed border-white/10 rounded-xl p-6 text-center hover:border-purple-500/20 transition relative">
              <input
                type="file"
                id="file-input"
                accept=".pdf,.txt"
                onChange={handleFileChange}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
              <div className="space-y-2">
                <Upload size={24} className="text-gray-500 mx-auto" />
                <div className="text-xs font-bold text-gray-300">
                  {fileToUpload ? fileToUpload.name : "Choose PDF or Text File"}
                </div>
                <p className="text-[9px] text-gray-600 font-light">Max size: 5MB</p>
              </div>
            </div>

            <button
              type="submit"
              disabled={!fileToUpload || isUploading}
              className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs flex items-center justify-center space-x-1.5 transition active:scale-95 disabled:opacity-50"
            >
              <RefreshCw size={12} className={isUploading ? "animate-spin" : ""} />
              <span>{isUploading ? "Indexing..." : "Upload & Vectorize"}</span>
            </button>
          </form>
        </div>

        {/* Indexed Document list */}
        <div className="lg:col-span-2 glass-card p-6 rounded-2xl text-left space-y-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <Database size={16} className="text-cyan-400" />
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">Active RAG Repository</h3>
            </div>
            <button
              onClick={fetchDocuments}
              className="p-1.5 rounded-lg bg-white/5 border border-white/10 text-gray-300 hover:text-white transition active:scale-95"
            >
              <RefreshCw size={12} className={isLoading ? "animate-spin" : ""} />
            </button>
          </div>

          <div className="space-y-3.5">
            {documents.length === 0 ? (
              <div className="text-center text-xs text-gray-500 py-20 italic">
                Knowledge base is empty. Upload your first B2B support policies PDF/Text file.
              </div>
            ) : (
              documents.map(doc => (
                <div key={doc.id} className="p-4 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between hover:border-purple-500/20 transition">
                  <div className="flex items-center space-x-3.5 min-w-0">
                    <div className="h-9 w-9 rounded-lg bg-cyan-600/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 shrink-0">
                      <FileText size={18} />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-white truncate max-w-[280px] leading-tight">{doc.filename}</h4>
                      <div className="flex items-center space-x-2 text-[9px] text-gray-500 mt-1 font-light">
                        <span>{(doc.file_size / 1024).toFixed(1)} KB</span>
                        <span>•</span>
                        <span>{new Date(doc.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4 shrink-0">
                    <span className="px-2 py-0.5 rounded bg-emerald-950/20 text-emerald-400 border border-emerald-500/20 text-[8px] font-bold uppercase tracking-wider flex items-center space-x-1">
                      <CheckCircle size={8} />
                      <span>Vectorized</span>
                    </span>
                    <button
                      onClick={() => handleDeleteDoc(doc.id)}
                      className="p-2 rounded-lg hover:bg-red-950/20 hover:text-red-400 text-gray-500 transition active:scale-95"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

    </div>
  );
}
