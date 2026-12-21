import { useRef, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Bookmark,
  Download,
  FileText,
  Layers,
  Loader2,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  buildStationsForConfig,
  useStudyStore,
} from '../../store/useStudyStore';
import { useViewerStore } from '../../store/useViewerStore';
import {
  extractStructuresFromPdfFile,
  extractStructuresFromText,
} from '../../utils/pdfStructureExtractor';
import type { ExtractedStudyItem } from '../../utils/pdfStructureExtractor';
import { resolveAnyEntity } from '../../utils/answerMatcher';

type StudySubTab = 'bell' | 'pdf' | 'views' | 'weak';

const SYSTEM_LABEL: Record<string, string> = {
  bone: 'Kemik',
  muscle: 'Kas',
  joint: 'Bağ',
  nerve: 'Sinir',
  vessel: 'Damar',
  landmark: 'Palpasyon',
};

interface StudyPanelProps {
  onSelectAction?: () => void;
}

export function StudyPanel({ onSelectAction }: StudyPanelProps) {
  const [subTab, setSubTab] = useState<StudySubTab>('bell');
  const [pasteText, setPasteText] = useState('');
  const [extracting, setExtracting] = useState(false);
  const [extracted, setExtracted] = useState<ExtractedStudyItem[]>([]);
  const [extractedSource, setExtractedSource] = useState<'pdf' | 'text'>('text');
  const [scannedWarning, setScannedWarning] = useState(false);
  const [listTitle, setListTitle] = useState('');

  const [viewName, setViewName] = useState('');
  const [viewNote, setViewNote] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const jsonInputRef = useRef<HTMLInputElement>(null);

  const landmarks = useViewerStore((s) => s.landmarks);
  const isolateDissectionIds = useViewerStore((s) => s.isolateDissectionIds);
  const setShowMuscles = useViewerStore((s) => s.setShowMuscles);
  const setShowJoints = useViewerStore((s) => s.setShowJoints);
  const setShowNerves = useViewerStore((s) => s.setShowNerves);
  const setShowVascular = useViewerStore((s) => s.setShowVascular);

  const savedViews = useStudyStore((s) => s.savedViews);
  const studyLists = useStudyStore((s) => s.studyLists);
  const weakSpots = useStudyStore((s) => s.weakSpots);
  const saveCurrentView = useStudyStore((s) => s.saveCurrentView);
  const applySavedView = useStudyStore((s) => s.applySavedView);
  const deleteSavedView = useStudyStore((s) => s.deleteSavedView);
  const exportStudyDataJson = useStudyStore((s) => s.exportStudyDataJson);
  const importStudyDataJson = useStudyStore((s) => s.importStudyDataJson);
  const saveStudyList = useStudyStore((s) => s.saveStudyList);
  const deleteStudyList = useStudyStore((s) => s.deleteStudyList);
  const removeWeakSpot = useStudyStore((s) => s.removeWeakSpot);
  const clearWeakSpots = useStudyStore((s) => s.clearWeakSpots);
  const openBellSetup = useStudyStore((s) => s.openBellSetup);
  const startBellExam = useStudyStore((s) => s.startBellExam);

  const weakList = Object.values(weakSpots).sort((a, b) => b.wrongCount - a.wrongCount);

  const isolateIdsWithLayers = (ids: string[]) => {
    const cleanIds = ids.filter((id) => Boolean(resolveAnyEntity(id)));
    if (cleanIds.length === 0) return;
    for (const id of cleanIds) {
      const ent = resolveAnyEntity(id);
      if (ent?.system === 'muscle') setShowMuscles(true);
      if (ent?.system === 'joint') setShowJoints(true);
      if (ent?.system === 'nerve') setShowNerves(true);
      if (ent?.system === 'vessel') setShowVascular(true);
    }
    isolateDissectionIds(cleanIds);
    onSelectAction?.();
  };

  const handleFileChange = async (file: File | null) => {
    if (!file) return;
    setExtracting(true);
    setScannedWarning(false);
    try {
      const res = await extractStructuresFromPdfFile(file, landmarks);
      setExtracted(res.items);
      setExtractedSource(res.sourceType);
      setScannedWarning(res.isScannedWarning);
      setListTitle(file.name.replace(/\.(pdf|txt)$/i, ''));
    } finally {
      setExtracting(false);
    }
  };

  const handleScanText = () => {
    if (!pasteText.trim()) return;
    const res = extractStructuresFromText(pasteText, landmarks, 'text');
    setExtracted(res.items);
    setExtractedSource('text');
    setScannedWarning(false);
  };

  const handleExportJson = () => {
    const blob = new Blob([exportStudyDataJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '3d-anatomy-lab-calisma-verileri.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = async (file: File | null) => {
    if (!file) return;
    setImportError(null);
    const txt = await file.text();
    const res = importStudyDataJson(txt);
    if (!res.ok) setImportError(res.error ?? 'İçe aktarılamadı.');
  };

  const subTabs: Array<{ id: StudySubTab; label: string }> = [
    { id: 'bell', label: 'Zil Sınavı' },
    { id: 'pdf', label: 'Ders PDF' },
    { id: 'views', label: 'Görünümler' },
    { id: 'weak', label: `Zayıf (${weakList.length})` },
  ];

  return (
    <div className="space-y-2.5 p-1 text-xs">
      <div className="grid grid-cols-4 gap-1 rounded-xl border border-white/10 bg-slate-900/90 p-1">
        {subTabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id)}
            className={`rounded-lg py-1.5 text-[10px] font-semibold transition-colors ${
              subTab === t.id
                ? 'bg-violet-600 text-white'
                : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* 1) ZİL SINAVI */}
      {subTab === 'bell' && (
        <div className="space-y-2.5 rounded-xl border border-amber-400/30 bg-amber-500/8 p-3">
          <div className="flex items-center gap-2 text-amber-200">
            <Bell className="h-4 w-4 text-amber-400" />
            <p className="font-semibold">45 sn Yazılı Zil Sınavı</p>
          </div>
          <p className="text-[11px] leading-relaxed text-slate-300">
            Gerçek anatomi laboratuvarı çan/zil sınavı simülatörü. İğnelenen yapının Latince veya Türkçe adını yazın; yazım hatası toleransı ve zil sesi desteklidir.
          </p>
          <button
            type="button"
            onClick={() => openBellSetup()}
            className="w-full rounded-xl bg-amber-500 py-2 text-xs font-bold text-slate-950 transition-colors hover:bg-amber-400"
          >
            Zil Sınavı Kur ve Başlat
          </button>
        </div>
      )}

      {/* 2) DERS PDF / METİN -> 3D ÇALIŞMA LİSTESİ */}
      {subTab === 'pdf' && (
        <div className="space-y-2.5">
          <div className="space-y-2 rounded-xl border border-white/10 bg-slate-900/65 p-2.5">
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.txt"
              onChange={(e) => void handleFileChange(e.target.files?.[0] ?? null)}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={extracting}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-violet-400/50 bg-violet-500/10 py-2.5 text-[11px] font-semibold text-violet-200 hover:bg-violet-500/20 disabled:opacity-50"
            >
              {extracting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <FileText className="h-3.5 w-3.5" />
              )}
              <span>{extracting ? 'PDF Taranıyor...' : '.pdf veya .txt Dosya Seç'}</span>
            </button>

            <textarea
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              rows={3}
              placeholder="Veya ders notu metnini buraya yapıştırın (ör. M. biceps brachii, N. radialis, Radius, A. brachialis...)"
              className="w-full rounded-xl border border-white/10 bg-slate-950 p-2 text-[11px] text-slate-100 placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
            />
            <button
              type="button"
              onClick={handleScanText}
              className="w-full rounded-xl bg-violet-600 py-1.5 text-[11px] font-semibold text-white hover:bg-violet-500"
            >
              Metni Tara ve Yapıları Bul
            </button>

            {scannedWarning && (
              <div className="flex items-start gap-1.5 rounded-lg border border-amber-400/40 bg-amber-500/10 p-2 text-[10.5px] text-amber-200">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>
                  Bu PDF taranmış görsel içeriyor olabilir; ders notu metnini yukarıdaki kutuya yapıştırarak tarayabilirsiniz.
                </span>
              </div>
            )}
          </div>

          {extracted.length > 0 && (
            <div className="space-y-2 rounded-xl border border-violet-400/35 bg-violet-500/10 p-2.5">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-semibold text-violet-100">
                  Bu Dersin Yapıları — {extracted.length} parça
                </p>
                <button
                  type="button"
                  onClick={() => setExtracted([])}
                  className="text-[10px] text-slate-400 hover:text-white"
                >
                  Temizle
                </button>
              </div>

              <div className="max-h-40 space-y-1 overflow-y-auto pr-0.5">
                {extracted.map((item) => (
                  <div
                    key={`${item.system}:${item.id}`}
                    className="flex items-center justify-between gap-1.5 rounded-lg border border-white/10 bg-slate-950/70 px-2 py-1"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[10.5px] font-semibold text-slate-100">
                        {item.nameTr}
                      </p>
                      <p className="truncate text-[9.5px] text-slate-400">
                        {SYSTEM_LABEL[item.system]} · {item.nameLa}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setExtracted((prev) =>
                          prev.filter((x) => !(x.system === item.system && x.id === item.id)),
                        )
                      }
                      className="text-slate-500 hover:text-rose-300"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => isolateIdsWithLayers(extracted.map((x) => x.id))}
                  className="flex w-full items-center justify-center gap-1 rounded-lg bg-sky-600 py-1.5 text-[10.5px] font-semibold text-white hover:bg-sky-500"
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>3D’de Sadece Bunları Aç</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const ids = extracted.filter((x) => x.system !== 'landmark').map((x) => x.id);
                    const cfg = {
                      poolType: 'study_list' as const,
                      stationCount: 20 as const,
                      durationSec: 45 as const,
                      strictLatin: false,
                      soundEnabled: true,
                      customIds: ids,
                    };
                    const stations = buildStationsForConfig(cfg, studyLists, weakSpots);
                    if (stations.length > 0) startBellExam(stations, cfg);
                  }}
                  className="flex w-full items-center justify-center gap-1 rounded-lg bg-amber-500 py-1.5 text-[10.5px] font-bold text-slate-950 hover:bg-amber-400"
                >
                  <Bell className="h-3.5 w-3.5" />
                  <span>Bu Listeyle Zil Sınavı</span>
                </button>
                <div className="flex gap-1">
                  <input
                    type="text"
                    value={listTitle}
                    onChange={(e) => setListTitle(e.target.value)}
                    placeholder="Liste adı (ör. 3. Hafta Ön Kol)"
                    className="min-w-0 flex-1 rounded-lg border border-white/10 bg-slate-950 px-2 py-1 text-[10.5px] text-white"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const ids = extracted
                        .filter((x) => x.system !== 'landmark')
                        .map((x) => x.id);
                      saveStudyList(listTitle || 'Ders Listesi', ids, extractedSource);
                      setListTitle('');
                    }}
                    className="shrink-0 rounded-lg border border-violet-400/50 bg-violet-600/30 px-2.5 py-1 text-[10.5px] font-semibold text-violet-100 hover:bg-violet-600/50"
                  >
                    Kaydet
                  </button>
                </div>
              </div>
            </div>
          )}

          {studyLists.length > 0 && (
            <div className="space-y-1">
              <p className="px-1 text-[10.5px] font-semibold text-slate-400">
                Kayıtlı Ders Listeleri ({studyLists.length}/8)
              </p>
              {studyLists.map((l) => (
                <div
                  key={l.id}
                  className="flex items-center justify-between gap-1.5 rounded-xl border border-white/10 bg-slate-900/60 px-2.5 py-2"
                >
                  <button
                    type="button"
                    onClick={() => isolateIdsWithLayers(l.structureIds)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <p className="truncate text-[11px] font-semibold text-slate-100">
                      {l.title}
                    </p>
                    <p className="text-[9.5px] text-slate-400">
                      {l.structureIds.length} yapı · {l.sourceType.toUpperCase()}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteStudyList(l.id)}
                    className="text-slate-500 hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3) KAYITLI GÖRÜNÜMLER */}
      {subTab === 'views' && (
        <div className="space-y-2.5">
          <div className="space-y-1.5 rounded-xl border border-white/10 bg-slate-900/65 p-2.5">
            <input
              type="text"
              value={viewName}
              onChange={(e) => setViewName(e.target.value)}
              placeholder="Görünüm adı (ör. Omuz Arka Kesit)"
              className="w-full rounded-lg border border-white/10 bg-slate-950 px-2.5 py-1.5 text-[11px] text-white"
            />
            <input
              type="text"
              value={viewNote}
              onChange={(e) => setViewNote(e.target.value)}
              placeholder="Kısa not (opsiyonel)"
              className="w-full rounded-lg border border-white/10 bg-slate-950 px-2.5 py-1.5 text-[11px] text-white"
            />
            <button
              type="button"
              onClick={() => {
                saveCurrentView(viewName || 'Kayıtlı Görünüm', viewNote);
                setViewName('');
                setViewNote('');
              }}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-sky-600 py-1.5 text-[11px] font-semibold text-white hover:bg-sky-500"
            >
              <Bookmark className="h-3.5 w-3.5" />
              <span>Mevcut Görünümü Kaydet</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-white/10 bg-slate-900 py-1.5 text-[10.5px] font-medium text-slate-200 hover:bg-slate-800"
            >
              <Download className="h-3.5 w-3.5" />
              <span>JSON Dışa Aktar</span>
            </button>
            <button
              type="button"
              onClick={() => jsonInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-white/10 bg-slate-900 py-1.5 text-[10.5px] font-medium text-slate-200 hover:bg-slate-800"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>JSON İçe Aktar</span>
            </button>
            <input
              ref={jsonInputRef}
              type="file"
              accept=".json"
              onChange={(e) => void handleImportJson(e.target.files?.[0] ?? null)}
              className="hidden"
            />
          </div>
          {importError && <p className="text-[10.5px] text-rose-300">{importError}</p>}

          <div className="space-y-1.5">
            {savedViews.length === 0 ? (
              <p className="rounded-xl border border-white/10 bg-slate-900/40 p-3 text-center text-[11px] text-slate-400">
                Henüz kayıtlı görünüm yok.
              </p>
            ) : (
              savedViews.map((v) => (
                <div
                  key={v.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-slate-900/65 px-2.5 py-2"
                >
                  <button
                    type="button"
                    onClick={() => {
                      applySavedView(v.id);
                      onSelectAction?.();
                    }}
                    className="min-w-0 flex-1 text-left"
                  >
                    <p className="truncate text-[11px] font-semibold text-sky-200">
                      {v.name}
                    </p>
                    {v.note && (
                      <p className="truncate text-[10px] text-slate-400">{v.note}</p>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteSavedView(v.id)}
                    className="text-slate-500 hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* 4) ZAYIF NOKTALAR */}
      {subTab === 'weak' && (
        <div className="space-y-2">
          {weakList.length === 0 ? (
            <p className="rounded-xl border border-white/10 bg-slate-900/40 p-3 text-center text-[11px] text-slate-400">
              Henüz zayıf nokta kaydı yok. Sınavlarda yanlış/boş bıraktığınız yapılar burada toplanır.
            </p>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => isolateIdsWithLayers(weakList.map((w) => w.structureId))}
                  className="rounded-lg bg-sky-600 py-1.5 text-[10.5px] font-semibold text-white hover:bg-sky-500"
                >
                  3D’de İzole Et
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const cfg = {
                      poolType: 'weak_spots' as const,
                      stationCount: 20 as const,
                      durationSec: 45 as const,
                      strictLatin: false,
                      soundEnabled: true,
                    };
                    const stations = buildStationsForConfig(cfg, studyLists, weakSpots);
                    if (stations.length > 0) startBellExam(stations, cfg);
                  }}
                  className="rounded-lg bg-amber-500 py-1.5 text-[10.5px] font-bold text-slate-950 hover:bg-amber-400"
                >
                  Zil Sınavı Başlat
                </button>
              </div>
              <div className="space-y-1">
                {weakList.map((w) => {
                  const ent = resolveAnyEntity(w.structureId);
                  return (
                    <div
                      key={w.structureId}
                      className="flex items-center justify-between gap-2 rounded-xl border border-rose-500/25 bg-rose-950/20 px-2.5 py-2"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[11px] font-semibold text-slate-100">
                          {ent?.nameTr ?? w.structureId}
                        </p>
                        <p className="text-[10px] text-rose-300">
                          {w.wrongCount} yanlış · seri {w.correctStreak}/2
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeWeakSpot(w.structureId)}
                        className="text-slate-500 hover:text-slate-200"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={clearWeakSpots}
                className="w-full rounded-lg border border-white/10 bg-slate-900 py-1.5 text-[10.5px] text-slate-400 hover:text-rose-300"
              >
                Listeyi Temizle
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
