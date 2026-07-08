import React from 'react';
import { FileText, Download, ShieldAlert, Award } from 'lucide-react';

export const MyDocuments = () => {
  const documents = [
    { id: 1, name: 'OJT Training Regulations Guidelines.pdf', size: '1.2 MB', category: 'Compliance' },
    { id: 2, name: 'Trainee Weekly Report WorkLog Template.docx', size: '254 KB', category: 'Templates' },
    { id: 3, name: 'Digital Security & Code of Conduct.pdf', size: '840 KB', category: 'Policy' },
  ];

  const handleDownload = (name) => {
    // Simulated trigger
    alert(`Initiating download for resource: ${name}`);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 md:p-6 animate-slide-up">
      {/* Title */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-neutral-900 tracking-tight">Documents Vault</h1>
        <p className="text-xs text-neutral-500 mt-1">Access essential company guidelines, weekly report templates, and support files.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {documents.map((doc) => (
          <div key={doc.id} className="dashboard-card flex flex-col justify-between hover:shadow-lg transition-shadow">
            <div className="flex gap-3">
              <div className="w-10 h-10 bg-orange-100 text-primary rounded-xl flex items-center justify-center shrink-0">
                <FileText className="w-5.5 h-5.5" />
              </div>
              <div>
                <h3 className="font-bold text-neutral-800 text-xs line-clamp-1">{doc.name}</h3>
                <span className="text-[9px] text-neutral-400 font-semibold uppercase tracking-wider mt-1 block">
                  Category: {doc.category} | Size: {doc.size}
                </span>
              </div>
            </div>

            <div className="pt-4 mt-4 border-t border-neutral-100 flex justify-end">
              <button
                onClick={() => handleDownload(doc.name)}
                className="btn-secondary py-1.5 px-4 text-[10px] uppercase font-bold tracking-wider flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5 text-neutral-500" />
                Download File
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MyDocuments;
