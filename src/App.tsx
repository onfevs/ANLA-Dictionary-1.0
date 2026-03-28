import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Map, Table as TableIcon, ChevronRight, Info, AlertCircle, ArrowLeft, Download, Asterisk } from 'lucide-react';
import anlaDataRaw from './data/anla_data.json';
import { ANLAData, Capa, Tabla } from './types';

const anlaData = anlaDataRaw as ANLAData;

export default function App() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedCapa, setSelectedCapa] = useState<Capa | null>(null);
  const [selectedTabla, setSelectedTabla] = useState<Tabla | null>(null);
  const [fieldFilter, setFieldFilter] = useState<'Todos' | 'Obligatorio' | 'Condicional' | 'Opcional'>('Todos');
  const [fieldSearchTerm, setFieldSearchTerm] = useState('');

  const categoryColors: Record<string, string> = {
    'GEOLOGÍA': 'bg-[#8B4513]',
    'SUELOS': 'bg-[#D2691E]',
    'HIDROLOGÍA': 'bg-[#0000FF]',
    'HIDROGEOLOGÍA': 'bg-[#00CED1]',
    'GEOTECNIA': 'bg-[#800080]',
    'ATMÓSFERA': 'bg-[#87CEEB]',
    'INVERSIÓN DEL 1%': 'bg-[#228B22]',
    'BIÓTICO CONTINENTAL Y COSTERO': 'bg-[#006400]',
    'PROYECTO': 'bg-[#FF4500]',
    'ZONIFICACIÓN': 'bg-[#FF1493]',
    'PAISAJE': 'bg-[#FFD700]',
    'SOCIOECONÓMICO': 'bg-[#A52A2A]',
    'RIESGOS Y AMENAZAS': 'bg-[#8B0000]',
    'GENERAL': 'bg-[#708090]'
  };

  const getCategoryColor = (cat: string) => categoryColors[cat] || 'bg-slate-600';

  const categories = useMemo(() => {
    const cats = new Set<string>();
    anlaData.capas.forEach(c => c.categoria && cats.add(c.categoria));
    anlaData.tablas.forEach(t => t.categoria && cats.add(t.categoria));
    return Array.from(cats).sort();
  }, []);

  const filteredCapas = useMemo(() => {
    return anlaData.capas.filter(capa => {
      const matchesSearch = capa.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          capa.id.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = !selectedCategory || capa.categoria === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [searchTerm, selectedCategory]);

  const filteredTablas = useMemo(() => {
    return anlaData.tablas.filter(tabla => {
      const matchesSearch = tabla.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          tabla.id.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = !selectedCategory || tabla.categoria === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [searchTerm, selectedCategory]);

  const handleBack = () => {
    if (selectedTabla && selectedCapa) {
      setSelectedTabla(null);
    } else {
      setSelectedCapa(null);
      setSelectedTabla(null);
    }
  };

  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(anlaData, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "anla_data.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const renderFieldBadge = (obligacion: string) => {
    const styles = {
      'Obligatorio': 'bg-rose-600 text-white border-rose-700 shadow-sm shadow-rose-200',
      'Condicional': 'bg-yellow-400 text-yellow-900 border-yellow-500',
      'Opcional': 'bg-slate-200 text-slate-700 border-slate-300'
    };
    return (
      <div className="flex items-center gap-1.5">
        <span className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase border flex items-center gap-1 ${styles[obligacion as keyof typeof styles] || styles['Opcional']}`}>
          {obligacion === 'Obligatorio' && <AlertCircle size={10} className="shrink-0" />}
          {obligacion}
        </span>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans text-slate-900 selection:bg-emerald-100 selection:text-emerald-900">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-6">
          <div className="flex items-center gap-3 cursor-pointer shrink-0" onClick={() => { setSelectedCapa(null); setSelectedTabla(null); setSearchTerm(''); setSelectedCategory(null); }}>
            <div className="bg-emerald-600 p-2.5 rounded-xl text-white shadow-lg shadow-emerald-200">
              <Map size={22} />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900 leading-none">ANLA Dictionary</h1>
              <p className="text-[10px] font-medium text-slate-400 uppercase tracking-widest mt-1">Data Model Explorer</p>
            </div>
          </div>
          
          <div className="relative flex-1 max-w-2xl">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Buscar por nombre o ID..."
              className="w-full pl-12 pr-4 py-3 bg-slate-100/50 border border-transparent rounded-2xl focus:bg-white focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500/50 transition-all outline-none text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={handleExportJSON}
              className="flex items-center gap-2 px-4 py-2.5 bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition-all text-sm font-semibold shadow-sm active:scale-95"
            >
              <Download size={18} />
              <span className="hidden md:inline">Exportar</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <AnimatePresence mode="wait">
          {!selectedCapa && !selectedTabla ? (
            <motion.div
              key="explorer"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-12"
            >
              {/* Categories Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Sidebar Categories */}
                <aside className="lg:col-span-4 space-y-6">
                  <div className="sticky top-24 space-y-4">
                    <div className="px-2">
                      <h2 className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] mb-4">Filtrar por Categoría</h2>
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                        <input
                          type="text"
                          placeholder="Filtrar categorías..."
                          className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500/50 outline-none transition-all"
                          onChange={(e) => {
                            const term = e.target.value.toLowerCase();
                            const buttons = document.querySelectorAll('.category-btn');
                            buttons.forEach((btn: any) => {
                              const text = btn.innerText.toLowerCase();
                              if (text.includes(term) || term === '') {
                                btn.style.display = 'flex';
                              } else {
                                btn.style.display = 'none';
                              }
                            });
                          }}
                        />
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 max-h-[70vh] overflow-y-auto pr-2 custom-scrollbar">
                      <button
                        onClick={() => setSelectedCategory(null)}
                        className={`category-btn px-4 py-3 rounded-xl text-xs font-bold transition-all text-left border shrink-0 flex items-center justify-between ${
                          selectedCategory === null 
                            ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg shadow-emerald-100' 
                            : 'bg-white border-slate-200 text-slate-600 hover:border-emerald-300 hover:text-emerald-600'
                        }`}
                      >
                        <span>Todas las categorías</span>
                        <ChevronRight size={14} className={selectedCategory === null ? 'opacity-100' : 'opacity-0'} />
                      </button>
                      {categories.map(cat => (
                        <button
                          key={cat}
                          onClick={() => setSelectedCategory(cat)}
                          className={`category-btn px-4 py-3 rounded-xl text-xs font-bold transition-all text-left border shrink-0 flex items-center justify-between gap-3 ${
                            selectedCategory === cat 
                              ? 'bg-white border-slate-900 text-slate-900 shadow-xl' 
                              : 'bg-white border-slate-200 text-slate-600 hover:border-slate-400'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`w-2 h-2 rounded-full shrink-0 ${getCategoryColor(cat)}`} />
                            <span className="truncate">{cat}</span>
                          </div>
                          <ChevronRight size={14} className={selectedCategory === cat ? 'opacity-100' : 'opacity-0'} />
                        </button>
                      ))}
                    </div>
                  </div>
                </aside>

                {/* Main Content */}
                <div className="lg:col-span-8 space-y-10">
                  {/* Capas */}
                  <section>
                    <div className="flex items-center justify-between mb-6 px-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-600">
                          <Map size={18} />
                        </div>
                        <h2 className="text-xl font-bold text-slate-800">Capas Vectoriales</h2>
                      </div>
                      <span className="text-xs font-bold text-slate-400 bg-slate-100 px-2 py-1 rounded-md">{filteredCapas.length} capas</span>
                    </div>
                    <div className="flex flex-col gap-4">
                      {filteredCapas.map(capa => (
                        <motion.div
                          key={capa.id}
                          whileHover={{ x: 4 }}
                          whileTap={{ scale: 0.995 }}
                          className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-xl hover:shadow-emerald-900/5 transition-all cursor-pointer group relative overflow-hidden"
                          onClick={() => setSelectedCapa(capa)}
                        >
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-3">
                                <span className={`text-[10px] font-bold text-white ${getCategoryColor(capa.categoria)} px-2 py-0.5 rounded-full uppercase tracking-wider`}>
                                  {capa.categoria || 'General'}
                                </span>
                                <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded-full uppercase tracking-wider border border-slate-100">
                                  {capa.geometria}
                                </span>
                              </div>
                              <h3 className="text-lg font-bold text-slate-800 group-hover:text-emerald-600 transition-colors mb-1">{capa.nombre}</h3>
                              <p className="text-xs text-slate-500 line-clamp-2">{capa.descripcion}</p>
                            </div>
                            <div className="flex items-center gap-6 shrink-0 md:border-l md:border-slate-100 md:pl-6">
                              <div className="flex flex-col items-end">
                                <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1">Relaciones</span>
                                <div className="flex items-center gap-1.5 text-slate-500">
                                  <TableIcon size={14} />
                                  <span className="text-xs font-bold">{capa.tablasRelacionadas.length}</span>
                                </div>
                              </div>
                              <ChevronRight size={20} className="text-slate-300 group-hover:text-emerald-500 transition-all group-hover:translate-x-1" />
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </section>

                  {/* Tablas */}
                  <section>
                    <div className="flex items-center justify-between mb-6 px-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600">
                          <TableIcon size={18} />
                        </div>
                        <h2 className="text-xl font-bold text-slate-800">Tablas Relacionales</h2>
                      </div>
                      <span className="text-xs font-bold text-slate-400 bg-slate-100 px-2 py-1 rounded-md">{filteredTablas.length} tablas</span>
                    </div>
                    <div className="flex flex-col gap-4">
                      {filteredTablas.map(tabla => (
                        <motion.div
                          key={tabla.id}
                          whileHover={{ x: 4 }}
                          whileTap={{ scale: 0.995 }}
                          className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-xl hover:shadow-blue-900/5 transition-all cursor-pointer group relative overflow-hidden"
                          onClick={() => setSelectedTabla(tabla)}
                        >
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-3">
                                <span className={`text-[10px] font-bold text-white ${getCategoryColor(tabla.categoria)} px-2 py-0.5 rounded-full uppercase tracking-wider`}>
                                  {tabla.categoria || 'General'}
                                </span>
                              </div>
                              <h3 className="text-lg font-bold text-slate-800 group-hover:text-blue-600 transition-colors mb-1">{tabla.nombre}</h3>
                              <p className="text-xs text-slate-500 line-clamp-2">{tabla.descripcion}</p>
                            </div>
                            <div className="flex items-center gap-6 shrink-0 md:border-l md:border-slate-100 md:pl-6">
                              <div className="flex flex-col items-end">
                                <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1">Campos</span>
                                <div className="flex items-center gap-1.5 text-slate-500">
                                  <Info size={14} />
                                  <span className="text-xs font-bold">{tabla.campos.length}</span>
                                </div>
                              </div>
                              <ChevronRight size={20} className="text-slate-300 group-hover:text-blue-500 transition-all group-hover:translate-x-1" />
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </section>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="detail"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="max-w-5xl mx-auto"
            >
              {/* Breadcrumbs */}
              <nav className="flex items-center gap-2 mb-6 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                <button onClick={() => { setSelectedCapa(null); setSelectedTabla(null); }} className="hover:text-emerald-600 transition-colors">Inicio</button>
                <ChevronRight size={10} />
                {selectedCapa && (
                  <>
                    <button 
                      onClick={() => setSelectedTabla(null)} 
                      className={`${selectedTabla ? 'hover:text-emerald-600' : 'text-emerald-600'} transition-colors`}
                    >
                      {selectedCapa.nombre}
                    </button>
                    {selectedTabla && (
                      <>
                        <ChevronRight size={10} />
                        <span className="text-blue-600">{selectedTabla.nombre}</span>
                      </>
                    )}
                  </>
                )}
                {!selectedCapa && selectedTabla && (
                  <span className="text-blue-600">{selectedTabla.nombre}</span>
                )}
              </nav>

              {/* Detail Header */}
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                  <div className="flex items-start gap-5">
                    <button 
                      onClick={handleBack}
                      className="mt-1 p-3 bg-white border border-slate-200 rounded-2xl text-slate-600 hover:bg-slate-50 hover:text-emerald-600 transition-all shadow-sm active:scale-90"
                    >
                      <ArrowLeft size={20} />
                    </button>
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        {selectedTabla ? (
                          <div className="flex items-center gap-2 px-2 py-1 bg-blue-50 text-blue-700 rounded-lg border border-blue-100">
                            <TableIcon size={14} />
                            <span className="text-[10px] font-bold uppercase tracking-wider">Tabla Relacional</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 px-2 py-1 bg-emerald-50 text-emerald-700 rounded-lg border border-emerald-100">
                            <Map size={14} />
                            <span className="text-[10px] font-bold uppercase tracking-wider">Capa Vectorial</span>
                          </div>
                        )}
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{selectedTabla?.categoria || selectedCapa?.categoria}</span>
                      </div>
                      <h2 className="text-3xl font-black text-slate-900 tracking-tight mb-6">
                        {selectedTabla?.nombre || selectedCapa?.nombre}
                      </h2>
                      
                      <div className="flex flex-col gap-4 max-w-3xl">
                        {(selectedTabla?.nombreTecnico || selectedCapa?.nombreTecnico) && (
                          <div className="bg-emerald-50/50 p-4 rounded-2xl border border-emerald-100 shadow-sm">
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-emerald-600 mb-1.5 flex items-center gap-1.5">
                              <Info size={12} />
                              Nombre Técnico
                            </h4>
                            <p className="font-mono text-sm font-bold text-emerald-800">
                              {selectedTabla?.nombreTecnico || selectedCapa?.nombreTecnico}
                            </p>
                          </div>
                        )}
                        
                        {(selectedTabla?.descripcion || selectedCapa?.descripcion) && (
                          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 shadow-sm">
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5 flex items-center gap-1.5">
                              <Info size={12} />
                              Descripción
                            </h4>
                            <p className="text-slate-600 leading-relaxed text-sm">
                              {selectedTabla?.descripcion || selectedCapa?.descripcion}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm w-full md:w-64 shrink-0">
                    <div className="relative w-full">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                      <input
                        type="text"
                        placeholder="Buscar campo..."
                        className="w-full pl-9 pr-3 py-2 bg-slate-50 border-none rounded-xl text-xs outline-none focus:ring-2 focus:ring-emerald-500/20"
                        value={fieldSearchTerm}
                        onChange={(e) => setFieldSearchTerm(e.target.value)}
                      />
                    </div>
                    <div className="h-px w-full bg-slate-100" />
                    <div className="flex flex-col gap-1">
                      {(['Todos', 'Obligatorio', 'Condicional', 'Opcional'] as const).map((f) => (
                        <button
                          key={f}
                          onClick={() => setFieldFilter(f)}
                          className={`px-4 py-2 rounded-xl text-[10px] font-bold transition-all text-left ${
                            fieldFilter === f 
                              ? 'bg-slate-900 text-white shadow-md' 
                              : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
                          }`}
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Table Content */}
                <div className="lg:col-span-2 space-y-8">
                  {/* Field Counts Summary */}
                  <div className="space-y-4">
                    <div className={`grid gap-4 ${fieldFilter === 'Todos' ? 'grid-cols-3' : 'grid-cols-1'}`}>
                      {['Obligatorio', 'Condicional', 'Opcional'].map(status => {
                        if (fieldFilter !== 'Todos' && fieldFilter !== status) return null;
                        
                        const count = (selectedTabla?.campos || selectedCapa?.campos || [])
                          .filter(c => c.obligacion === status).length;
                        const colors = {
                          'Obligatorio': 'bg-rose-50 text-rose-700 border-rose-100',
                          'Condicional': 'bg-amber-50 text-amber-700 border-amber-100',
                          'Opcional': 'bg-slate-50 text-slate-600 border-slate-100'
                        };
                        return (
                          <div key={status} className={`p-4 rounded-2xl border ${colors[status as keyof typeof colors]} flex flex-col items-center justify-center`}>
                            <span className="text-2xl font-black">{count}</span>
                            <span className="text-[10px] font-bold uppercase tracking-wider">{status}</span>
                          </div>
                        );
                      })}
                    </div>
                    
                    {fieldFilter === 'Todos' && (
                      <div className="flex items-center gap-4 px-4 py-2 bg-slate-50 rounded-xl border border-slate-100 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                        <span className="flex items-center gap-1">
                          <Asterisk size={12} className="text-rose-600" strokeWidth={3} />
                          Obligatorio
                        </span>
                        <span className="w-1 h-1 rounded-full bg-slate-200" />
                        <span>Condicional</span>
                        <span className="w-1 h-1 rounded-full bg-slate-200" />
                        <span>Opcional</span>
                      </div>
                    )}
                  </div>

                  <div className="bg-white rounded-[2rem] border border-slate-200 shadow-xl shadow-slate-200/20 overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-50/50 text-slate-400 text-[10px] uppercase tracking-[0.2em] font-black border-b border-slate-100">
                            <th className="px-6 py-5">Nombre del Campo</th>
                            <th className="px-6 py-5">Descripción</th>
                            <th className="px-6 py-5">Tipo</th>
                            <th className="px-6 py-5">Tamaño</th>
                            <th className="px-6 py-5">Estado</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                          {['Obligatorio', 'Condicional', 'Opcional'].map(status => {
                            const fields = (selectedTabla?.campos || selectedCapa?.campos || [])
                              .filter(campo => {
                                const matchesSearch = campo.nombre.toLowerCase().includes(fieldSearchTerm.toLowerCase());
                                const matchesFilter = fieldFilter === 'Todos' || campo.obligacion === fieldFilter;
                                const matchesStatus = campo.obligacion === status;
                                return matchesSearch && matchesFilter && matchesStatus;
                              });

                            if (fields.length === 0) return null;

                            return (
                              <React.Fragment key={status}>
                                <tr className="bg-slate-50/30">
                                  <td colSpan={5} className="px-6 py-2 text-[10px] font-black text-slate-400 uppercase tracking-widest border-y border-slate-100">
                                    {status} ({fields.length})
                                  </td>
                                </tr>
                                {fields.map(campo => (
                                  <tr key={campo.nombre} className={`group transition-colors ${campo.obligacion === 'Obligatorio' ? 'bg-rose-50/40 border-l-4 border-l-rose-500 border-y border-rose-100' : campo.obligacion === 'Condicional' ? 'bg-amber-50/10' : 'hover:bg-slate-50/50'}`}>
                                    <td className="px-6 py-5">
                                      <div className="flex flex-col">
                                        <div className="flex items-center gap-1">
                                          <span className={`font-mono text-sm font-bold ${campo.obligacion === 'Obligatorio' ? 'text-rose-700' : 'text-slate-700'} group-hover:text-emerald-600 transition-colors`}>
                                            {campo.nombre}
                                          </span>
                                          {campo.obligacion === 'Obligatorio' && (
                                            <Asterisk size={14} className="text-rose-600 shrink-0" strokeWidth={3} />
                                          )}
                                        </div>
                                      </div>
                                    </td>
                                    <td className="px-6 py-5">
                                      <span className="text-xs text-slate-500 line-clamp-2" title={campo.descripcion || 'Sin descripción'}>
                                        {campo.descripcion || <span className="text-slate-300 italic">Sin descripción</span>}
                                      </span>
                                    </td>
                                    <td className="px-6 py-5">
                                      <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded-lg">{campo.tipo}</span>
                                    </td>
                                    <td className="px-6 py-5 text-xs font-medium text-slate-400">{campo.tamano}</td>
                                    <td className="px-6 py-5">
                                      {renderFieldBadge(campo.obligacion)}
                                    </td>
                                  </tr>
                                ))}
                              </React.Fragment>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                {/* Sidebar Relationships */}
                <div className="space-y-6">
                  {selectedCapa && selectedCapa.tablasRelacionadas.length > 0 && (
                    <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-lg shadow-slate-200/20">
                      <div className="flex items-center gap-2 mb-6">
                        <div className="w-6 h-6 rounded-md bg-blue-100 flex items-center justify-center text-blue-600">
                          <TableIcon size={14} />
                        </div>
                        <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">Tablas Relacionadas</h3>
                      </div>
                      <div className="space-y-3">
                        {selectedCapa.tablasRelacionadas.map(tablaId => {
                          const tabla = anlaData.tablas.find(t => t.id === tablaId);
                          if (!tabla) return null;
                          return (
                            <motion.div
                              key={tabla.id}
                              whileHover={{ x: 4 }}
                              onClick={() => setSelectedTabla(tabla)}
                              className="p-4 bg-slate-50 rounded-2xl border border-transparent hover:border-blue-200 hover:bg-blue-50 transition-all cursor-pointer group"
                            >
                              <h4 className="text-xs font-bold text-slate-700 group-hover:text-blue-700 transition-colors">{tabla.nombre}</h4>
                              <div className="flex items-center justify-between mt-2">
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">{tabla.campos.length} campos</span>
                                <ChevronRight size={14} className="text-slate-300 group-hover:text-blue-500 transition-all" />
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {selectedTabla && (
                    <div className="bg-emerald-900 p-8 rounded-[2rem] text-white shadow-xl shadow-emerald-900/20 relative overflow-hidden group">
                      <div className="absolute -bottom-10 -right-10 opacity-10 group-hover:scale-110 transition-transform duration-700">
                        <AlertCircle size={160} />
                      </div>
                      <div className="relative z-10">
                        <h3 className="text-lg font-black mb-4">Integridad de Datos</h3>
                        <p className="text-emerald-100/80 text-sm leading-relaxed mb-6">
                          Para garantizar la relación entre la capa espacial y esta tabla, asegúrese de que el campo de identificación (ej. <span className="text-white font-mono font-bold">ID_PUNTO</span>) sea idéntico en ambos registros.
                        </p>
                        <div className="flex items-center gap-2 text-emerald-300 font-bold text-xs uppercase tracking-widest">
                          <Info size={14} />
                          <span>Estándar ANLA v2.1</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-12 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2 opacity-50 grayscale">
              <div className="bg-slate-800 p-1.5 rounded-lg text-white">
                <Map size={16} />
              </div>
              <span className="text-sm font-bold tracking-tight">ANLA Data Explorer</span>
            </div>
            <p className="text-slate-400 text-xs font-medium max-w-md text-center md:text-right">
              Esta herramienta es un visor interactivo del Diccionario de Datos Geográficos de la Autoridad Nacional de Licencias Ambientales (ANLA).
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
