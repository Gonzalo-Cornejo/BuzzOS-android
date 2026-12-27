import React, { useMemo, useState } from 'react';
import {
  Search,
  Bookmark,
  BookmarkCheck,
  ChevronLeft,
  ChevronRight,
  Mic,
  Newspaper,
  X,
} from 'lucide-react';
import { GOOGLE_DISCOVER_ARTICLES } from '../data/themes';
import { LauncherTheme, NewsArticle } from '../types/launcher';

interface GoogleDiscoverPanelProps {
  theme: LauncherTheme;
  onBackToDesktop: () => void;
}

const CATEGORIES: ('Para ti' | 'Tecnología' | 'Ciencia' | 'Diseño' | 'Deportes')[] = [
  'Para ti',
  'Tecnología',
  'Ciencia',
  'Diseño',
  'Deportes',
];

export const GoogleDiscoverPanel: React.FC<GoogleDiscoverPanelProps> = ({
  theme,
  onBackToDesktop,
}) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('Para ti');
  const [savedIds, setSavedIds] = useState<string[]>(['art-1']);
  const [activeArticle, setActiveArticle] = useState<NewsArticle | null>(null);
  const [searchMessage, setSearchMessage] = useState<string | null>(null);

  const isDark = theme.surface === 'dark';

  const filteredArticles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GOOGLE_DISCOVER_ARTICLES.filter((item) => {
      const matchCat = category === 'Para ti' || item.category === category;
      const matchQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.source.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [category, query]);

  const toggleSave = (id: string) => {
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearchMessage(`Mostrando resultados de novedades para «${query.trim()}»`);
    setTimeout(() => setSearchMessage(null), 2600);
  };

  return (
    <div
      className="relative flex h-full w-full flex-col overflow-hidden"
      style={{
        backgroundColor: isDark ? '#0F1117' : '#F8FAFC',
        color: isDark ? '#F1F5F9' : '#0F172A',
      }}
    >
      {/* Top Google Discover Header */}
      <div
        className="shrink-0 border-b px-4 pt-3 pb-3"
        style={{
          borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)',
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <span
            className="text-[11px] font-medium whitespace-nowrap"
            style={{ color: isDark ? '#94A3B8' : '#64748B' }}
          >
            Noticias
          </span>

          <div className="font-display flex items-center text-[19px] font-semibold tracking-tight select-none">
            <span className="text-[#4285F4]">G</span>
            <span className="text-[#EA4335]">o</span>
            <span className="text-[#FBBC05]">o</span>
            <span className="text-[#4285F4]">g</span>
            <span className="text-[#34A853]">l</span>
            <span className="text-[#EA4335]">e</span>
          </div>

          <button
            type="button"
            onClick={onBackToDesktop}
            className="flex min-h-[36px] items-center gap-1 rounded-lg pl-2 text-xs font-medium transition-opacity hover:opacity-75"
            style={{ color: isDark ? '#CBD5E1' : '#475569' }}
          >
            <span className="whitespace-nowrap">Escritorios</span>
            <ChevronRight size={16} />
          </button>
        </div>

        {/* Search input */}
        <form onSubmit={handleSearchSubmit} className="mt-2.5">
          <div
            className="flex items-center gap-2 rounded-xl border px-3 py-2"
            style={{
              backgroundColor: isDark ? '#1A1D27' : '#FFFFFF',
              borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.1)',
            }}
          >
            <Search size={15} className={isDark ? 'text-slate-400' : 'text-slate-500'} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar novedades, temas o fuentes..."
              className="w-full bg-transparent text-xs outline-none placeholder:opacity-60"
            />
            {query ? (
              <button
                type="button"
                aria-label="Limpiar búsqueda"
                onClick={() => setQuery('')}
                className="text-slate-400 hover:text-slate-200"
              >
                <X size={14} />
              </button>
            ) : (
              <Mic size={15} className={isDark ? 'text-slate-400' : 'text-slate-500'} />
            )}
          </div>
        </form>

        {searchMessage && (
          <p className="mt-2 text-[11px]" style={{ color: theme.accentColor }}>
            {searchMessage}
          </p>
        )}

        {/* Filter tabs (functional interactive buttons) */}
        <div className="no-scrollbar mt-2.5 flex items-center gap-1 overflow-x-auto pb-0.5">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className="shrink-0 rounded-lg px-2.5 py-1.5 text-[11px] font-medium whitespace-nowrap transition-colors"
                style={{
                  backgroundColor: active
                    ? isDark
                      ? 'rgba(255,255,255,0.14)'
                      : '#0F172A'
                    : 'transparent',
                  color: active ? '#FFFFFF' : isDark ? '#94A3B8' : '#475569',
                }}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Feed */}
      <div className="no-scrollbar flex-1 overflow-y-auto px-4 py-3 pb-10">
        <div className="mb-3 flex items-center justify-between text-[11px]" style={{ color: isDark ? '#94A3B8' : '#64748B' }}>
          <span>Actualizado hace unos momentos</span>
          <span>{filteredArticles.length} artículos</span>
        </div>

        {filteredArticles.length === 0 ? (
          <div className="py-12 text-center">
            <Newspaper size={28} className="mx-auto opacity-40" />
            <p className="mt-2 text-xs opacity-70">No encontramos noticias con ese filtro.</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCategory('Para ti');
              }}
              className="mt-3 text-xs font-semibold underline"
              style={{ color: theme.accentColor }}
            >
              Ver todas las novedades
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredArticles.map((article, idx) => {
              const saved = savedIds.includes(article.id);
              const isLead = idx === 0;
              return (
                <article
                  key={article.id}
                  onClick={() => setActiveArticle(article)}
                  className="cursor-pointer overflow-hidden rounded-2xl border transition-transform duration-150 active:scale-[0.99]"
                  style={{
                    backgroundColor: isDark ? '#161923' : '#FFFFFF',
                    borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)',
                  }}
                >
                  {isLead && article.imageUrl ? (
                    <div
                      className="relative aspect-[16/9] w-full overflow-hidden"
                      style={{ background: article.accentGradient }}
                    >
                      <img
                        src={article.imageUrl}
                        alt={article.title}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : article.imageUrl ? (
                    <div
                      className="relative aspect-[16/8.5] w-full overflow-hidden"
                      style={{ background: article.accentGradient }}
                    >
                      <img
                        src={article.imageUrl}
                        alt={article.title}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : (
                    <div
                      className="flex h-20 w-full items-end p-3.5"
                      style={{ background: article.accentGradient }}
                    >
                      <span className="text-[11px] font-medium text-white/85">
                        {article.category}
                      </span>
                    </div>
                  )}

                  <div className="p-3.5">
                    <h3 className="text-[14px] leading-snug font-semibold tracking-tight">
                      {article.title}
                    </h3>
                    <p
                      className="mt-1.5 line-clamp-2 text-[12px] leading-relaxed"
                      style={{ color: isDark ? '#94A3B8' : '#475569' }}
                    >
                      {article.summary}
                    </p>
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <div
                        className="flex min-w-0 items-center gap-1.5 truncate text-[11px]"
                        style={{ color: isDark ? '#94A3B8' : '#64748B' }}
                      >
                        <span className="font-medium">{article.source}</span>
                        <span aria-hidden="true">·</span>
                        <span>{article.timeAgo}</span>
                        <span aria-hidden="true">·</span>
                        <span>{article.readTime}</span>
                      </div>
                      <button
                        type="button"
                        aria-label={saved ? 'Quitar de guardados' : 'Guardar noticia'}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleSave(article.id);
                        }}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors hover:bg-black/10"
                        style={{ color: saved ? theme.accentColor : isDark ? '#94A3B8' : '#64748B' }}
                      >
                        {saved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Reader overlay */}
      {activeArticle && (
        <div
          className="animate-sheet-up absolute inset-0 z-30 flex flex-col"
          style={{
            backgroundColor: isDark ? '#0F1117' : '#FFFFFF',
            color: isDark ? '#F1F5F9' : '#0F172A',
          }}
        >
          <div
            className="flex shrink-0 items-center justify-between border-b px-4 py-3"
            style={{ borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)' }}
          >
            <button
              type="button"
              onClick={() => setActiveArticle(null)}
              className="flex min-h-[36px] items-center gap-1 text-xs font-medium hover:opacity-75"
            >
              <ChevronLeft size={16} />
              <span>Volver a Google</span>
            </button>
            <button
              type="button"
              onClick={() => toggleSave(activeArticle.id)}
              className="flex min-h-[36px] items-center gap-1 text-xs font-medium"
              style={{ color: savedIds.includes(activeArticle.id) ? theme.accentColor : undefined }}
            >
              {savedIds.includes(activeArticle.id) ? (
                <>
                  <BookmarkCheck size={15} /> Guardado
                </>
              ) : (
                <>
                  <Bookmark size={15} /> Guardar
                </>
              )}
            </button>
          </div>
          <div className="no-scrollbar flex-1 overflow-y-auto px-4 py-4">
            <div
              className="text-[11px] font-medium"
              style={{ color: isDark ? '#94A3B8' : '#64748B' }}
            >
              {activeArticle.category} · {activeArticle.source} · {activeArticle.timeAgo}
            </div>
            <h2 className="font-display mt-2 text-xl leading-tight font-semibold">
              {activeArticle.title}
            </h2>
            {activeArticle.imageUrl && (
              <img
                src={activeArticle.imageUrl}
                alt={activeArticle.title}
                decoding="async"
                referrerPolicy="no-referrer"
                className="mt-4 aspect-[16/9] w-full rounded-xl object-cover"
              />
            )}
            <div
              className="mt-4 space-y-3 text-[13px] leading-relaxed"
              style={{ color: isDark ? '#CBD5E1' : '#334155' }}
            >
              {activeArticle.fullText.split('\n\n').map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
