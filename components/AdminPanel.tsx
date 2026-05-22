'use client';

import React, { useState, useEffect } from 'react';
import { Plus, Users, Sliders, Check, Layers, FileText, Trash2, Edit3, X } from 'lucide-react';

interface Target {
  id: string;
  name: string;
  targetValue: string;
  targetType: 'PERSONAL' | 'GROUP';
}

interface Template {
  id: string;
  name: string;
  templateContent: string;
}

interface Rule {
  id: string;
  topicPattern: string;
  alertType: string;
  cooldownSeconds: number;
  templateId: string;
  template: { name: string };
  ruleTargets: { targetId: string; target: { name: string } }[];
}

export default function AdminPanel() {
  const [activeTab, setActiveTab] = useState<'targets' | 'templates' | 'rules'>('targets');
  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

  // State Data Master
  const [targets, setTargets] = useState<Target[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [rules, setRules] = useState<Rule[]>([]);

  // State Input Form Target
  const [targetName, setTargetName] = useState('');
  const [targetValue, setTargetValue] = useState('');
  const [targetType, setTargetType] = useState<'PERSONAL' | 'GROUP'>('PERSONAL');

  // State Input Form Template
  const [templateName, setTemplateName] = useState('');
  const [templateContent, setTemplateContent] = useState('');
  const [editingTemplateId, setEditingTemplateId] = useState<string | null>(null);

  // State Input Form Rule
  const [topicPattern, setTopicPattern] = useState('');
  const [alertType, setAlertType] = useState('');
  const [cooldown, setCooldown] = useState(60);
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [selectedTargets, setSelectedTargets] = useState<string[]>([]);
  const [editingRuleId, setEditingRuleId] = useState<string | null>(null);

  const loadAllData = async () => {
    try {
      const [resT, resM, resR] = await Promise.all([
        fetch(`${API_URL}/admin/targets`),
        fetch(`${API_URL}/admin/templates`),
        fetch(`${API_URL}/admin/rules`)
      ]);
      const [t, m, r] = await Promise.all([resT.json(), resM.json(), resR.json()]);
      if (t.success) setTargets(t.data);
      if (m.success) setTemplates(m.data);
      if (r.success) setRules(r.data);
    } catch (err) {
      console.error('Gagal memuat data administrasi', err);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const handleAddTarget = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetName || !targetValue) return;
    try {
      const res = await fetch(`${API_URL}/admin/targets`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: targetName, targetValue, targetType })
      });
      if (res.ok) {
        setTargetName('');
        setTargetValue('');
        loadAllData();
      }
    } catch (err) {
      alert('Gagal menambah target');
    }
  };

  // ================= ACTION TEMPLATE (SUBMIT / EDIT / DELETE) =================
  const handleTemplateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!templateName || !templateContent) return;

    const url = editingTemplateId 
      ? `${API_URL}/admin/templates/${editingTemplateId}` 
      : `${API_URL}/admin/templates`;
    const method = editingTemplateId ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: templateName, templateContent })
      });
      if (res.ok) {
        setTemplateName('');
        setTemplateContent('');
        setEditingTemplateId(null);
        loadAllData();
      }
    } catch (err) {
      alert('Gagal menyimpan template');
    }
  };

  const startEditTemplate = (tmpl: Template) => {
    setEditingTemplateId(tmpl.id);
    setTemplateName(tmpl.name);
    setTemplateContent(tmpl.templateContent);
  };

  const handleDeleteTemplate = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus template ini?')) return;
    try {
      const res = await fetch(`${API_URL}/admin/templates/${id}`, { method: 'DELETE' });
      if (res.ok) loadAllData();
    } catch (err) {
      alert('Gagal menghapus template');
    }
  };

  // ================= ACTION RULE (SUBMIT / EDIT / DELETE) =================
  const handleRuleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topicPattern || !alertType || !selectedTemplate || selectedTargets.length === 0) {
      alert('Mohon lengkapi seluruh field dan pilih minimal 1 target!');
      return;
    }

    const url = editingRuleId 
      ? `${API_URL}/admin/rules/${editingRuleId}` 
      : `${API_URL}/admin/rules`;
    const method = editingRuleId ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topicPattern,
          alertType,
          cooldownSeconds: cooldown,
          templateId: selectedTemplate,
          targetIds: selectedTargets
        })
      });
      if (res.ok) {
        setTopicPattern('');
        setAlertType('');
        setSelectedTemplate('');
        setSelectedTargets([]);
        setEditingRuleId(null);
        loadAllData();
      }
    } catch (err) {
      alert('Gagal menyimpan rule');
    }
  };

  const startEditRule = (rule: Rule) => {
    setEditingRuleId(rule.id);
    setTopicPattern(rule.topicPattern);
    setAlertType(rule.alertType);
    setCooldown(rule.cooldownSeconds);
    setSelectedTemplate(rule.templateId);
    setSelectedTargets(rule.ruleTargets.map(rt => rt.targetId));
  };

  const handleDeleteRule = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus aturan routing ini?')) return;
    try {
      const res = await fetch(`${API_URL}/admin/rules/${id}`, { method: 'DELETE' });
      if (res.ok) loadAllData();
    } catch (err) {
      alert('Gagal menghapus rule');
    }
  };

  const toggleTargetSelection = (id: string) => {
    setSelectedTargets(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="w-full rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-100 shadow-xl overflow-hidden">
      {/* Tab Navigasi */}
      <div className="flex border-b border-zinc-800 bg-zinc-950/40 overflow-x-auto scrollbar-none">
        <button
          onClick={() => setActiveTab('targets')}
          className={`flex-1 min-w-[100px] flex items-center justify-center gap-1.5 py-3 text-[11px] font-semibold tracking-wider uppercase transition-colors border-b-2 ${
            activeTab === 'targets' ? 'border-emerald-500 text-emerald-400 bg-zinc-900/50' : 'border-transparent text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <Users className="h-3.5 w-3.5" /> Target ({targets.length})
        </button>
        <button
          onClick={() => setActiveTab('templates')}
          className={`flex-1 min-w-[100px] flex items-center justify-center gap-1.5 py-3 text-[11px] font-semibold tracking-wider uppercase transition-colors border-b-2 ${
            activeTab === 'templates' ? 'border-emerald-500 text-emerald-400 bg-zinc-900/50' : 'border-transparent text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <FileText className="h-3.5 w-3.5" /> Template ({templates.length})
        </button>
        <button
          onClick={() => setActiveTab('rules')}
          className={`flex-1 min-w-[100px] flex items-center justify-center gap-1.5 py-3 text-[11px] font-semibold tracking-wider uppercase transition-colors border-b-2 ${
            activeTab === 'rules' ? 'border-emerald-500 text-emerald-400 bg-zinc-900/50' : 'border-transparent text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <Sliders className="h-3.5 w-3.5" /> Rule ({rules.length})
        </button>
      </div>

      <div className="p-4">
        {/* ================= TAB TARGETS ================= */}
        {activeTab === 'targets' && (
          <div className="space-y-5">
            <form onSubmit={handleAddTarget} className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-zinc-950/50 p-3 rounded-lg border border-zinc-800/60">
              <input
                type="text"
                placeholder="Nama (Misal: Satpam)"
                value={targetName}
                onChange={e => setTargetName(e.target.value)}
                className="bg-zinc-900 border border-zinc-800 rounded px-2.5 py-1.5 text-xs focus:outline-none focus:border-zinc-700 placeholder-zinc-600"
              />
              <input
                type="text"
                placeholder="No HP (@s.whatsapp.net)"
                value={targetValue}
                onChange={e => setTargetValue(e.target.value)}
                className="bg-zinc-900 border border-zinc-800 rounded px-2.5 py-1.5 text-xs focus:outline-none focus:border-zinc-700 placeholder-zinc-600 font-mono"
              />
              <div className="flex gap-1.5">
                <select
                  value={targetType}
                  onChange={e => setTargetType(e.target.value as any)}
                  className="bg-zinc-900 border border-zinc-800 rounded px-1 py-1.5 text-xs focus:outline-none focus:border-zinc-700 flex-1"
                >
                  <option value="PERSONAL">Personal</option>
                  <option value="GROUP">Group</option>
                </select>
                <button type="submit" className="bg-emerald-600 hover:bg-emerald-500 text-white rounded px-3 transition-colors flex items-center justify-center">
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </form>

            <div className="space-y-1.5 max-h-[320px] overflow-y-auto pr-1">
              {targets.length === 0 ? (
                <p className="text-center text-xs text-zinc-600 py-4">Belum ada nomor target terdaftar.</p>
              ) : (
                targets.map(t => (
                  <div key={t.id} className="flex items-center justify-between p-2.5 rounded border border-zinc-800/60 bg-zinc-900/40 text-xs">
                    <div>
                      <span className="font-medium text-zinc-200">{t.name}</span>
                      <p className="text-[10px] text-zinc-500 font-mono mt-0.5">{t.targetValue}</p>
                    </div>
                    <span className="text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-zinc-400">
                      {t.targetType}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ================= TAB TEMPLATES ================= */}
        {activeTab === 'templates' && (
          <div className="space-y-5">
            <form onSubmit={handleTemplateSubmit} className={`space-y-3 p-3 rounded-lg border text-xs transition-colors ${editingTemplateId ? 'bg-amber-950/20 border-amber-500/30' : 'bg-zinc-950/50 border-zinc-800/60'}`}>
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-bold text-zinc-500 uppercase">
                  {editingTemplateId ? '⚡ Mode Edit Template' : 'Nama Template'}
                </label>
                {editingTemplateId && (
                  <button type="button" onClick={() => { setEditingTemplateId(null); setTemplateName(''); setTemplateContent(''); }} className="text-zinc-400 hover:text-zinc-200 flex items-center gap-0.5 text-[10px]">
                    <X className="h-3 w-3" /> Batal Edit
                  </button>
                )}
              </div>
              
              <input
                type="text"
                placeholder="Misal: Template Pelanggaran Kamera"
                value={templateName}
                onChange={e => setTemplateName(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded px-2.5 py-1.5 focus:outline-none focus:border-zinc-700 placeholder-zinc-600"
              />
              
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-zinc-500 uppercase">Isi Pesan Template</label>
                <textarea
                  rows={4}
                  placeholder={`ID: {{deviceId}}\nMessage: {{description}}`}
                  value={templateContent}
                  onChange={e => setTemplateContent(e.target.value)}
                  className="bg-zinc-900 border border-zinc-800 rounded px-2.5 py-1.5 focus:outline-none focus:border-zinc-700 placeholder-zinc-600 font-mono text-xs resize-none"
                />
              </div>
              
              <button type="submit" className={`w-full font-semibold py-1.5 rounded transition-colors text-xs flex items-center justify-center gap-1 ${editingTemplateId ? 'bg-amber-600 hover:bg-amber-500 text-white' : 'bg-emerald-600 hover:bg-emerald-500 text-white'}`}>
                {editingTemplateId ? <Edit3 className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                {editingTemplateId ? 'Perbarui Template' : 'Simpan Template'}
              </button>
            </form>

            <div className="space-y-1.5 max-h-[220px] overflow-y-auto pr-1">
              {templates.length === 0 ? (
                <p className="text-center text-xs text-zinc-600 py-4">Belum ada template pesan dibuat.</p>
              ) : (
                templates.map(m => (
                  <div key={m.id} className="p-2.5 rounded border border-zinc-800/60 bg-zinc-900/40 text-xs space-y-1 group">
                    <div className="flex items-center justify-between">
                      <div className="font-semibold text-zinc-200">{m.name}</div>
                      <div className="flex items-center gap-1">
                        <button onClick={() => startEditTemplate(m)} className="p-1 rounded text-zinc-500 hover:text-amber-400 hover:bg-zinc-800/80 transition-colors" title="Edit Template">
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button onClick={() => handleDeleteTemplate(m.id)} className="p-1 rounded text-zinc-500 hover:text-red-400 hover:bg-zinc-800/80 transition-colors" title="Hapus Template">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <pre className="text-[10px] text-zinc-400 bg-zinc-950/60 p-2 rounded font-mono border border-zinc-850 whitespace-pre-wrap">
                      {m.templateContent}
                    </pre>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ================= TAB RULES ================= */}
        {activeTab === 'rules' && (
          <div className="space-y-5">
            <form onSubmit={handleRuleSubmit} className={`space-y-3 p-3 rounded-lg border text-xs transition-colors ${editingRuleId ? 'bg-amber-950/20 border-amber-500/30' : 'bg-zinc-950/50 border-zinc-800/60'}`}>
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-bold text-zinc-500 uppercase">
                  {editingRuleId ? '⚡ Mode Edit Aturan MQTT' : 'Form Aturan Baru'}
                </label>
                {editingRuleId && (
                  <button type="button" onClick={() => { setEditingRuleId(null); setTopicPattern(''); setAlertType(''); setSelectedTemplate(''); setSelectedTargets([]); }} className="text-zinc-400 hover:text-zinc-200 flex items-center gap-0.5 text-[10px]">
                    <X className="h-3 w-3" /> Batal Edit
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="flex flex-col gap-1">
                  <input
                    type="text"
                    placeholder="Topic Pattern (alerts/+/spatial/#)"
                    value={topicPattern}
                    onChange={e => setTopicPattern(e.target.value)}
                    className="bg-zinc-900 border border-zinc-800 rounded px-2.5 py-1.5 focus:outline-none focus:border-zinc-700 placeholder-zinc-600"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <input
                    type="text"
                    placeholder="Alert Type Key (INTRUSION_ALERT)"
                    value={alertType}
                    onChange={e => setAlertType(e.target.value)}
                    className="bg-zinc-900 border border-zinc-800 rounded px-2.5 py-1.5 focus:outline-none focus:border-zinc-700 placeholder-zinc-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="flex flex-col gap-1">
                  <label className="text-[9px] font-bold text-zinc-500 uppercase px-1">Cooldown (Detik)</label>
                  <input
                    type="number"
                    value={cooldown}
                    onChange={e => setCooldown(Number(e.target.value))}
                    className="bg-zinc-900 border border-zinc-800 rounded px-2.5 py-1.5 focus:outline-none focus:border-zinc-700"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[9px] font-bold text-zinc-500 uppercase px-1">Ikatan Template</label>
                  <select
                    value={selectedTemplate}
                    onChange={e => setSelectedTemplate(e.target.value)}
                    className="bg-zinc-900 border border-zinc-800 rounded px-2 py-1.5 focus:outline-none focus:border-zinc-700"
                  >
                    <option value="">-- Pilih Template --</option>
                    {templates.map(m => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-zinc-500 uppercase">Kirim Ke Target</label>
                <div className="flex flex-wrap gap-1 max-h-[80px] overflow-y-auto border border-zinc-800 bg-zinc-900 p-1.5 rounded">
                  {targets.map(t => {
                    const isSelected = selectedTargets.includes(t.id);
                    return (
                      <button
                        type="button"
                        key={t.id}
                        onClick={() => toggleTargetSelection(t.id)}
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium border transition-colors ${
                          isSelected 
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' 
                            : 'bg-zinc-950/40 text-zinc-400 border-zinc-800 hover:border-zinc-700'
                        }`}
                      >
                        {isSelected && <Check className="h-3 w-3" />}
                        {t.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button type="submit" className={`w-full font-semibold py-1.5 rounded transition-colors text-xs flex items-center justify-center gap-1 ${editingRuleId ? 'bg-amber-600 hover:bg-amber-500 text-white' : 'bg-emerald-600 hover:bg-emerald-500 text-white'}`}>
                {editingRuleId ? <Edit3 className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                {editingRuleId ? 'Perbarui Aturan MQTT' : 'Simpan Aturan MQTT'}
              </button>
            </form>

            {/* List View Rules */}
            <div className="space-y-1.5 max-h-[220px] overflow-y-auto pr-1">
              {rules.length === 0 ? (
                <p className="text-center text-xs text-zinc-600 py-4">Belum ada aturan routing MQTT.</p>
              ) : (
                rules.map(r => (
                  <div key={r.id} className="p-2.5 rounded border border-zinc-800/60 bg-zinc-900/40 text-xs space-y-1">
                    <div className="flex items-center justify-between font-mono text-[11px]">
                      <div className="flex items-center gap-2">
                        <span className="bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-300 font-semibold">{r.topicPattern}</span>
                        <span className="text-amber-400 font-bold">{r.alertType}</span>
                      </div>
                      <div className="flex items-center gap-0.5">
                        <button onClick={() => startEditRule(r)} className="p-1 rounded text-zinc-500 hover:text-amber-400 hover:bg-zinc-800/50 transition-colors" title="Edit Rule">
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button onClick={() => handleDeleteRule(r.id)} className="p-1 rounded text-zinc-500 hover:text-red-400 hover:bg-zinc-800/50 transition-colors" title="Hapus Rule">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="text-[10px] text-zinc-500 flex flex-wrap gap-x-2 gap-y-0.5 pt-0.5">
                      <span className="flex items-center gap-0.5"><Layers className="h-2.5 w-2.5" /> {r.template?.name || 'Tanpa Template'}</span>
                      <span>• Cooldown: {r.cooldownSeconds}s</span>
                    </div>
                    <div className="flex flex-wrap gap-1 pt-1 border-t border-zinc-800/30 mt-1">
                      {r.ruleTargets.map((rt, idx) => (
                        <span key={idx} className="bg-zinc-950 text-zinc-400 border border-zinc-800/80 px-1 rounded text-[9px]">
                          @{rt.target?.name}
                        </span>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}