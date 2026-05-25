import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Smartphone, Copy, Check, MessageSquare, ImageIcon, Sparkles, Send, Eye } from 'lucide-react';
import { PortfolioItem, CategoryKey } from '../types';

interface ProjectPageProps {
  project: PortfolioItem & { category: CategoryKey; shortDesc: string };
  onBack: () => void;
  phone: string;
}

export default function ProjectPage({ project, onBack, phone }: ProjectPageProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const [manualCount, setManualCount] = useState(0);

  // Set the current photo index to 0 whenever project changes
  useEffect(() => {
    setActiveIndex(0);
    setManualCount(0);
    // Scroll to top when loading a new project page
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [project]);

  const images = project.images;
  
  // Safe clamped index to prevent rendering out-of-bounds array items during project transitions
  const safeActiveIndex = activeIndex < images.length ? activeIndex : 0;
  const currentImage = images[safeActiveIndex] || '';

  // Automatic slideshow rotation every 10 seconds (resets whenever length or manual interaction happens)
  useEffect(() => {
    if (images.length <= 1) return;

    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % images.length);
    }, 10000);

    return () => clearInterval(interval);
  }, [images.length, manualCount]);

  const handleSelectImage = (idx: number) => {
    setActiveIndex(idx);
    setManualCount(prev => prev + 1);
  };

  const copyLink = async () => {
    // Generate page URL with hash
    const slug = project.name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-');
    const fullUrl = `${window.location.origin}${window.location.pathname}#/projeto/${slug}`;
    
    let success = false;
    try {
      await navigator.clipboard.writeText(fullUrl);
      success = true;
    } catch (err) {
      // Fallback for iframes and unfocused documents
      try {
        const textArea = document.createElement("textarea");
        textArea.value = fullUrl;
        
        // Avoid styling and layout impacts
        textArea.style.top = "0";
        textArea.style.left = "0";
        textArea.style.position = "fixed";
        textArea.style.opacity = "0";
        
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        
        success = document.execCommand('copy');
        document.body.removeChild(textArea);
      } catch (fallbackErr) {
        console.error('Fallback copy failed:', fallbackErr);
      }
    }

    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } else {
      // Ultimate manual fallback if both fails
      try {
        window.prompt("Copie o link abaixo manualmente:", fullUrl);
      } catch (promptErr) {
        console.error('Manual prompt failed:', promptErr);
      }
    }
  };

  const getCategoryLabel = (cat: string) => {
    switch (cat) {
      case 'social': return 'Social Media • Criação de Artes';
      case 'wordpress': return 'Webdesign & WordPress';
      case 'editorial': return 'Editoriais & Capas';
      case 'sports': return 'Flyers Esportivos';
      case 'military': return 'Experiência Militar';
      default: return 'Trabalho de Design';
    }
  };

  // Pre-fill WhatsApp message
  const preFilledMessage = encodeURIComponent(
    `Olá Igor! Vi seu site e fiquei muito interessado no projeto *${project.name}*. Gostaria de tirar algumas dúvidas e solicitar um orçamento personalizado para o meu negócio!`
  );
  const whatsappUrl = `https://wa.me/${phone.replace(/[^0-9]/g, '')}?text=${preFilledMessage}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="min-h-screen bg-[#020617] text-slate-100 font-sans pb-24"
    >
      {/* Decorative ambient glowing grids */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-[120px] pointer-events-none -translate-y-1/2" />
      <div className="absolute top-1/3 right-1/4 w-[400px] h-[400px] bg-cyan-500/5 rounded-full blur-[100px] pointer-events-none" />

      {/* High-contrast Breadcrumbs / Top Navigation Strip */}
      <div className="sticky top-0 z-40 bg-[#020617]/80 backdrop-blur-md border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <button
            onClick={onBack}
            className="group flex items-center space-x-2.5 text-xs font-semibold text-slate-300 hover:text-white transition-all duration-200"
          >
            <div className="p-2 rounded-xl bg-white/5 border border-white/10 group-hover:bg-cyan-500/20 group-hover:border-cyan-500/30 group-hover:text-cyan-400 group-hover:scale-105 transition-all">
              <ArrowLeft className="h-4 w-4" />
            </div>
            <span className="group-hover:translate-x-1 transition-transform">Voltar para o Portfólio</span>
          </button>

          <span className="hidden md:inline-flex items-center text-[10px] font-mono text-slate-500 tracking-wider uppercase">
            Página do Projeto • {project.name}
          </span>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-600 text-xs font-semibold text-white shadow-lg shadow-indigo-500/20 hover:scale-[1.02] transition-all"
          >
            <Smartphone className="h-3.5 w-3.5 text-cyan-300" />
            <span className="hidden sm:inline">Solicitar Orçamento</span>
            <span className="sm:hidden">Orçamento</span>
          </a>
        </div>
      </div>

      {/* Main Single Page Responsive Grid */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          
          {/* Column Left: High-resolution Aspect-Square Image Presentation & Selector */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Visualizer Shell - strictly square and aligned */}
            <div className="relative aspect-square w-full rounded-3xl overflow-hidden bg-slate-950 border border-white/10 shadow-2xl shadow-indigo-950/20">
              {currentImage ? (
                <img
                  src={currentImage}
                  alt={`${project.name} original high res`}
                  className="w-full h-full object-contain p-1"
                />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500">
                  <ImageIcon className="h-10 w-10 mb-2 opacity-50" />
                  <span className="text-xs">Nenhum criativo cadastrado</span>
                </div>
              )}

              {/* Floating Counter info */}
              <div className="absolute bottom-4 left-4 z-20 flex space-x-2 select-none">
                <span className="text-[9px] uppercase font-mono font-bold tracking-widest px-3 py-1.5 bg-slate-950/90 border border-white/10 backdrop-blur rounded-full text-slate-300 shadow-md shadow-black/80">
                  Capa {safeActiveIndex + 1} de {images.length}
                </span>
              </div>
            </div>

            {/* Thumbnail Navigation Rack */}
            {images.length > 1 && (
              <div className="bg-white/[0.01] border border-white/5 rounded-2xl p-4">
                <p className="font-mono text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-3 text-center sm:text-left">
                  Galeria de Trabalhos ({images.length} Peças) • Clique para Visualizar
                </p>
                <div className="flex flex-wrap gap-2 justify-center sm:justify-start">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSelectImage(idx)}
                      className={`relative h-16 w-16 rounded-xl overflow-hidden border-2 flex-shrink-0 transition-all duration-150 ${
                        safeActiveIndex === idx
                          ? 'border-cyan-400 scale-[1.05] bg-cyan-500/10 shadow-lg shadow-black/50'
                          : 'border-white/10 opacity-70 hover:opacity-100 hover:scale-[1.02]'
                      }`}
                    >
                      <img
                        src={img}
                        alt="thumbnail"
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Column Right: Portfolio Description & Interaction Panels */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Project Header card */}
            <div className="bg-gradient-to-br from-white/[0.03] to-white/[0.01] border border-white/10 rounded-3xl p-6 sm:p-8 shadow-xl">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 text-[9px] font-bold uppercase tracking-widest text-cyan-300 rounded-full mb-4">
                <Sparkles className="h-3 w-3 text-cyan-400 animate-pulse" />
                {getCategoryLabel(project.category)}
              </span>

              <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-white tracking-tight leading-none mb-3">
                {project.name}
              </h1>

              {project.shortDesc && (
                <p className="font-sans text-sm text-cyan-200/80 font-medium leading-relaxed italic border-l-2 border-cyan-400 pl-4 mt-2">
                  {project.shortDesc}
                </p>
              )}
            </div>

            {/* Premium CTA Panel to trigger conversion */}
            <div className="bg-gradient-to-r from-indigo-950/30 to-slate-950/30 border border-white/10 rounded-3xl p-6 sm:p-8 space-y-4 shadow-xl">
              <div className="text-center sm:text-left">
                <h4 className="font-display font-bold text-lg text-white">Precisa de algo semelhante?</h4>
                <p className="font-sans text-xs text-slate-400 font-light mt-1">
                  Atendimento personalizado, design voltado à conversão e entrega veloz. Fale comigo agora!
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 inline-flex items-center justify-center space-x-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-indigo-500 text-slate-950 font-sans font-bold text-xs hover:from-cyan-400 hover:to-indigo-400 hover:scale-[1.01] shadow-2xl shadow-indigo-500/10 transition-all duration-200"
                >
                  <Send className="h-4 w-4" />
                  <span>Chamar no WhatsApp</span>
                </a>

                <button
                  onClick={copyLink}
                  className="inline-flex items-center justify-center space-x-1.5 px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 hover:text-white font-sans text-xs font-semibold transition-all"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-cyan-400" />
                      <span>Link Copiado!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      <span>Compartilhar</span>
                    </>
                  )}
                </button>
              </div>


            </div>

          </div>
        </div>
      </main>
    </motion.div>
  );
}
