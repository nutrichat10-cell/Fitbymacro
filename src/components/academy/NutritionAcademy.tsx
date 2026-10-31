import React, { useState } from 'react';
import {
  BookOpen,
  Sliders,
  Sparkles,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Target,
  HelpCircle,
  X,
  ArrowRight,
  Flame,
  Apple,
  Scale,
  FileText,
  Heart,
  Droplets,
  ChevronRight,
  Award,
  Share2
} from 'lucide-react';
import { BrandLogo } from '../BrandLogo';
import { ACADEMY_TRACKS, Lesson, AcademyTrack } from '../../data/academyLessons';
import { InteractiveTools } from './InteractiveTools';
import { AiMealUnderstanding } from './AiMealUnderstanding';

interface NutritionAcademyProps {
  onBackToLanding: () => void;
  onOpenFunnel: () => void;
  initialTab?: 'library' | 'tools' | 'ai-understanding';
}

export const NutritionAcademy: React.FC<NutritionAcademyProps> = ({
  onBackToLanding,
  onOpenFunnel,
  initialTab = 'library'
}) => {
  const [activeMainTab, setActiveMainTab] = useState<'library' | 'tools' | 'ai-understanding'>(initialTab);
  const [selectedTrackId, setSelectedTrackId] = useState<string>('all');
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);

  // Quiz state for active lesson
  const [selectedQuizAnswer, setSelectedQuizAnswer] = useState<number | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>([]);

  const handleOpenLesson = (lesson: Lesson) => {
    setActiveLesson(lesson);
    setSelectedQuizAnswer(null);
    setQuizSubmitted(false);
  };

  const handleCloseLesson = () => {
    setActiveLesson(null);
    setSelectedQuizAnswer(null);
    setQuizSubmitted(false);
  };

  const handleCompleteLesson = (lessonId: string) => {
    if (!completedLessonIds.includes(lessonId)) {
      setCompletedLessonIds((prev) => [...prev, lessonId]);
    }
    handleCloseLesson();
  };

  // Helper to render track icons
  const renderTrackIcon = (iconName: string) => {
    switch (iconName) {
      case 'Flame': return <Flame className="w-5 h-5 text-amber-600" />;
      case 'Apple': return <Apple className="w-5 h-5 text-emerald-600" />;
      case 'Scale': return <Scale className="w-5 h-5 text-emerald-700" />;
      case 'FileText': return <FileText className="w-5 h-5 text-blue-600" />;
      case 'Heart': return <Heart className="w-5 h-5 text-rose-600" />;
      case 'Droplets': return <Droplets className="w-5 h-5 text-cyan-600" />;
      default: return <BookOpen className="w-5 h-5 text-[#1B3E09]" />;
    }
  };

  // Filter lessons
  const filteredTracks = selectedTrackId === 'all'
    ? ACADEMY_TRACKS
    : ACADEMY_TRACKS.filter((t) => t.id === selectedTrackId);

  const totalLessonsCount = ACADEMY_TRACKS.reduce((acc, t) => acc + t.lessons.length, 0);

  return (
    <div className="min-h-screen bg-[#F9FBF9] text-[#1B3E09] flex flex-col selection:bg-[#1B3E09] selection:text-[#EBF3EC]">
      {/* ========================================================= */}
      {/* 1. TOP NAVIGATION HEADER                                   */}
      {/* ========================================================= */}
      <header className="sticky top-0 z-40 bg-[#FAF8F5]/95 backdrop-blur-md border-b border-[#1B3E09]/[0.08] px-4 sm:px-8 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToLanding}
            className="w-9 h-9 rounded-xl border border-[#1B3E09]/15 hover:bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center cursor-pointer transition-colors active:scale-95"
            title="Back to FitByMacro Home"
            aria-label="Back to FitByMacro Home"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2">
            <BrandLogo size="xs" variant="dark" />
            <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#EBF3EC] text-[#1B3E09] border border-[#1B3E09]/10">
              Nutrition Academy
            </span>
          </div>
        </div>

        {/* Progress tracker */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden md:flex items-center gap-1.5 text-xs font-bold text-[#1B3E09]/75 bg-white px-3 py-1.5 rounded-xl border border-[#1B3E09]/10">
            <Award className="w-4 h-4 text-emerald-700" />
            <span>Progress: {completedLessonIds.length} of {totalLessonsCount} Completed</span>
          </div>

          <button
            type="button"
            onClick={onOpenFunnel}
            className="min-h-[40px] px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-extrabold text-[#EBF3EC] bg-[#1B3E09] hover:bg-[#2A5C14] hover:text-white transition-all shadow-sm active:scale-98 cursor-pointer flex items-center gap-1.5"
          >
            <span>Start Free Trial</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* ========================================================= */}
      {/* 2. HERO BANNER                                            */}
      {/* ========================================================= */}
      <section className="relative overflow-hidden bg-[#FAF8F5] border-b border-[#1B3E09]/[0.08] py-10 sm:py-14 px-4 sm:px-8">
        <div className="max-w-5xl mx-auto space-y-4 text-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-[#EBF3EC] text-[#1B3E09] border border-[#1B3E09]/10 shadow-2xs">
            <BookOpen className="w-3.5 h-3.5 text-emerald-800" />
            <span>Science-Backed Nutrition Education</span>
          </div>

          <h1
            className="text-3xl sm:text-5xl font-black text-[#1B3E09] tracking-tight max-w-3xl mx-auto leading-tight"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            Understand your food.<br />Master your macros.
          </h1>

          <p className="text-sm sm:text-base text-[#1B3E09]/80 max-w-2xl mx-auto leading-relaxed font-medium">
            No fads or extreme restrictions. Build sustainable nutritional literacy, understand the biochemical math behind energy balance, and learn how AI accurately estimates meal composition.
          </p>

          {/* Main 3 Section Tabs */}
          <div className="pt-4 flex justify-center">
            <div className="inline-flex p-1 bg-white border border-[#1B3E09]/15 rounded-2xl shadow-sm gap-1 max-w-full overflow-x-auto">
              <button
                type="button"
                onClick={() => setActiveMainTab('library')}
                className={`py-2.5 px-4 sm:px-6 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer transition-all whitespace-nowrap ${
                  activeMainTab === 'library'
                    ? 'bg-[#1B3E09] text-white shadow-xs'
                    : 'text-[#1B3E09]/70 hover:text-[#1B3E09] hover:bg-[#EBF3EC]'
                }`}
              >
                <BookOpen className="w-4 h-4" />
                <span>Curriculum Library</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveMainTab('tools')}
                className={`py-2.5 px-4 sm:px-6 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer transition-all whitespace-nowrap ${
                  activeMainTab === 'tools'
                    ? 'bg-[#1B3E09] text-white shadow-xs'
                    : 'text-[#1B3E09]/70 hover:text-[#1B3E09] hover:bg-[#EBF3EC]'
                }`}
              >
                <Sliders className="w-4 h-4" />
                <span>Interactive Learning Tools</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveMainTab('ai-understanding')}
                className={`py-2.5 px-4 sm:px-6 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer transition-all whitespace-nowrap ${
                  activeMainTab === 'ai-understanding'
                    ? 'bg-[#1B3E09] text-white shadow-xs'
                    : 'text-[#1B3E09]/70 hover:text-[#1B3E09] hover:bg-[#EBF3EC]'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                <span>AI Meal Understanding</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 3. MAIN TAB CONTENT AREA                                  */}
      {/* ========================================================= */}
      <main className="flex-1 max-w-6xl mx-auto w-full p-4 sm:p-8 space-y-8">
        {/* TAB 1: CURRICULUM LIBRARY */}
        {activeMainTab === 'library' && (
          <div className="space-y-6 animate-fade-in">
            {/* Track Filter Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
              <button
                type="button"
                onClick={() => setSelectedTrackId('all')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  selectedTrackId === 'all'
                    ? 'bg-[#1B3E09] text-white'
                    : 'bg-white border border-[#1B3E09]/15 text-[#1B3E09]/70 hover:bg-[#EBF3EC]'
                }`}
              >
                All 6 Tracks ({totalLessonsCount} Lessons)
              </button>
              {ACADEMY_TRACKS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedTrackId(t.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    selectedTrackId === t.id
                      ? 'bg-[#1B3E09] text-white'
                      : 'bg-white border border-[#1B3E09]/15 text-[#1B3E09]/70 hover:bg-[#EBF3EC]'
                  }`}
                >
                  {t.title.split(':')[0]}
                </button>
              ))}
            </div>

            {/* Tracks & Lessons List */}
            <div className="space-y-10">
              {filteredTracks.map((track) => (
                <div key={track.id} className="space-y-4">
                  {/* Track Header */}
                  <div className="flex items-center gap-3 pb-2 border-b border-[#1B3E09]/10">
                    <div className="w-10 h-10 rounded-xl bg-white border border-[#1B3E09]/10 shadow-2xs flex items-center justify-center shrink-0">
                      {renderTrackIcon(track.iconName)}
                    </div>
                    <div>
                      <h2 className="text-xl sm:text-2xl font-black text-[#1B3E09]">
                        {track.title}
                      </h2>
                      <p className="text-xs sm:text-sm text-[#1B3E09]/70 mt-0.5">
                        {track.description}
                      </p>
                    </div>
                  </div>

                  {/* Lessons Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {track.lessons.map((lesson) => {
                      const isCompleted = completedLessonIds.includes(lesson.id);
                      return (
                        <div
                          key={lesson.id}
                          onClick={() => handleOpenLesson(lesson)}
                          className={`bg-white border rounded-2xl p-5 flex flex-col justify-between hover:shadow-md transition-all cursor-pointer group ${
                            isCompleted
                              ? 'border-emerald-300 bg-emerald-50/30'
                              : 'border-[#1B3E09]/10 hover:border-[#1B3E09]/30'
                          }`}
                        >
                          <div className="space-y-2.5">
                            <div className="flex items-center justify-between text-[11px] font-bold text-[#1B3E09]/60">
                              <span className="flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5" />
                                {lesson.readTime}
                              </span>
                              {isCompleted && (
                                <span className="flex items-center gap-1 text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full text-[10px] font-black">
                                  <CheckCircle2 className="w-3 h-3" />
                                  Completed
                                </span>
                              )}
                            </div>

                            <h3 className="font-black text-base sm:text-lg text-[#1B3E09] group-hover:text-[#2A5C14] transition-colors leading-snug">
                              {lesson.title}
                            </h3>

                            <p className="text-xs text-[#1B3E09]/75 line-clamp-2 leading-relaxed">
                              {lesson.shortDesc}
                            </p>
                          </div>

                          <div className="pt-4 mt-2 border-t border-[#1B3E09]/[0.06] flex items-center justify-between text-xs font-bold text-[#1B3E09]">
                            <span className="text-[#1B3E09]/80 group-hover:text-[#1B3E09]">
                              Read & Take Quiz
                            </span>
                            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: INTERACTIVE LEARNING TOOLS */}
        {activeMainTab === 'tools' && (
          <div className="animate-fade-in">
            <InteractiveTools />
          </div>
        )}

        {/* TAB 3: AI MEAL UNDERSTANDING */}
        {activeMainTab === 'ai-understanding' && (
          <div className="animate-fade-in">
            <AiMealUnderstanding />
          </div>
        )}
      </main>

      {/* ========================================================= */}
      {/* 4. LESSON DETAIL MODAL (Learning Objective, Explanations, Quiz) */}
      {/* ========================================================= */}
      {activeLesson && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-sm overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-[#1B3E09]/15 rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] animate-fade-in">
            {/* Modal Header */}
            <div className="px-5 sm:px-7 py-4 border-b border-[#1B3E09]/10 flex items-center justify-between bg-[#FAF8F5] shrink-0">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#EBF3EC] text-[#1B3E09]">
                  Lesson · {activeLesson.readTime}
                </span>
                <span className="text-xs font-bold text-[#1B3E09]/60">FitByMacro Academy</span>
              </div>
              <button
                type="button"
                onClick={handleCloseLesson}
                className="w-8 h-8 rounded-full text-[#1B3E09]/60 hover:text-[#1B3E09] hover:bg-[#EBF3EC] flex items-center justify-center cursor-pointer transition-colors"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 sm:p-7 overflow-y-auto space-y-6 text-[#1B3E09]">
              {/* Title */}
              <div>
                <h3
                  className="text-2xl sm:text-3xl font-black tracking-tight"
                  style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                >
                  {activeLesson.title}
                </h3>
              </div>

              {/* Learning Objective Box */}
              <div className="bg-[#EBF3EC] border border-[#1B3E09]/15 rounded-2xl p-4 space-y-1">
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#1B3E09]">
                  <Target className="w-4 h-4 text-emerald-800" />
                  <span>Learning Objective</span>
                </div>
                <p className="text-xs sm:text-sm text-[#1B3E09]/90 font-medium leading-relaxed">
                  {activeLesson.objective}
                </p>
              </div>

              {/* In-depth Explanation paragraphs */}
              <div className="space-y-3.5 text-xs sm:text-sm text-[#1B3E09]/85 leading-relaxed font-normal">
                {activeLesson.explanation.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>

              {/* Key Takeaways */}
              <div className="bg-[#FAF8F5] border border-[#1B3E09]/10 rounded-2xl p-4 sm:p-5 space-y-2">
                <span className="text-xs font-black uppercase tracking-wider text-[#1B3E09] block">
                  Key Scientific Takeaways:
                </span>
                <ul className="space-y-1.5 text-xs sm:text-sm text-[#1B3E09]/80">
                  {activeLesson.keyTakeaways.map((point, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Practical Examples */}
              <div className="space-y-3">
                <h4 className="text-xs font-black uppercase tracking-wider text-[#1B3E09]/70">
                  Practical Real-Life Examples:
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {activeLesson.practicalExamples.map((ex, i) => (
                    <div key={i} className="bg-[#F9FBF9] border border-[#1B3E09]/10 rounded-xl p-3.5 space-y-1">
                      <div className="font-bold text-xs sm:text-sm text-[#1B3E09]">{ex.title}</div>
                      <p className="text-[11px] sm:text-xs text-[#1B3E09]/75 leading-relaxed">{ex.description}</p>
                      {ex.macroImpact && (
                        <div className="text-[10px] sm:text-[11px] font-mono font-bold text-emerald-800 bg-white px-2 py-0.5 rounded border border-[#1B3E09]/10 w-fit mt-1">
                          {ex.macroImpact}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Interactive Knowledge-Check Quiz */}
              <div className="bg-white border-2 border-[#1B3E09]/15 rounded-2xl p-4 sm:p-5 space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-[#1B3E09]/10">
                  <HelpCircle className="w-4 h-4 text-emerald-700" />
                  <span className="font-black text-xs sm:text-sm text-[#1B3E09]">
                    Knowledge Check: Test Your Understanding
                  </span>
                </div>

                <p className="text-xs sm:text-sm font-bold text-[#1B3E09]">
                  {activeLesson.quiz.question}
                </p>

                <div className="space-y-2">
                  {activeLesson.quiz.options.map((option, optIdx) => {
                    const isSelected = selectedQuizAnswer === optIdx;
                    const isCorrect = optIdx === activeLesson.quiz.correctIndex;
                    let optionStyle = 'bg-[#F9FBF9] text-[#1B3E09] border-[#1B3E09]/15 hover:bg-[#EBF3EC]';

                    if (quizSubmitted) {
                      if (isCorrect) {
                        optionStyle = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-bold';
                      } else if (isSelected && !isCorrect) {
                        optionStyle = 'bg-rose-50 border-rose-400 text-rose-950';
                      } else {
                        optionStyle = 'opacity-40 border-neutral-200';
                      }
                    } else if (isSelected) {
                      optionStyle = 'bg-[#1B3E09] text-white border-[#1B3E09] shadow-xs';
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={quizSubmitted}
                        onClick={() => setSelectedQuizAnswer(optIdx)}
                        className={`w-full text-left p-3 rounded-xl border text-xs sm:text-sm transition-all cursor-pointer flex items-center justify-between ${optionStyle}`}
                      >
                        <span>{option}</span>
                        {quizSubmitted && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {/* Quiz feedback */}
                {!quizSubmitted ? (
                  <button
                    type="button"
                    disabled={selectedQuizAnswer === null}
                    onClick={() => setQuizSubmitted(true)}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#1B3E09] hover:bg-[#2A5C14] disabled:opacity-40 text-white font-bold text-xs sm:text-sm cursor-pointer transition-all"
                  >
                    Check Answer
                  </button>
                ) : (
                  <div className="space-y-3 pt-1 animate-fade-in">
                    <div
                      className={`p-3 rounded-xl text-xs sm:text-sm font-medium ${
                        selectedQuizAnswer === activeLesson.quiz.correctIndex
                          ? 'bg-emerald-100/70 border border-emerald-300 text-emerald-950'
                          : 'bg-amber-100/70 border border-amber-300 text-amber-950'
                      }`}
                    >
                      <strong className="block mb-0.5">
                        {selectedQuizAnswer === activeLesson.quiz.correctIndex ? '🎉 Excellent!' : '💡 Good Try!'}
                      </strong>
                      <p className="text-xs leading-relaxed">{activeLesson.quiz.explanation}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCompleteLesson(activeLesson.id)}
                      className="w-full py-2.5 px-4 rounded-xl bg-[#1B3E09] hover:bg-[#2A5C14] text-white font-black text-xs sm:text-sm cursor-pointer transition-all shadow-sm"
                    >
                      Mark Lesson as Completed
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
