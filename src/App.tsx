import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Volume2, RefreshCw, ArrowRight, Star } from 'lucide-react';
import confetti from 'canvas-confetti';

type Language = 'en' | 'ar' | 'de';
type ObjectType = 'apple' | 'banana' | 'car' | 'dog' | 'cat';

const dictionary = {
  en: {
    start: "Start Game",
    howMany: (obj: string) => `How many ${obj}?`,
    correct: "Correct!",
    tryAgain: "Try again!",
    next: "Next",
    score: "Score",
    level: "Level",
    levelUp: "Level Up!",
    objects: {
      apple: { singular: "Apple", plural: "Apples", emoji: "🍎" },
      banana: { singular: "Banana", plural: "Bananas", emoji: "🍌" },
      car: { singular: "Car", plural: "Cars", emoji: "🚗" },
      dog: { singular: "Dog", plural: "Dogs", emoji: "🐶" },
      cat: { singular: "Cat", plural: "Cats", emoji: "🐱" },
    }
  },
  ar: {
    start: "ابدأ اللعبة",
    howMany: (obj: string) => `كم ${obj}؟`,
    correct: "صحيح!",
    tryAgain: "حاول مرة أخرى!",
    next: "التالي",
    score: "النقاط",
    level: "المستوى",
    levelUp: "مستوى جديد!",
    objects: {
      apple: { singular: "تفاحة", plural: "تفاحات", emoji: "🍎" },
      banana: { singular: "موزة", plural: "موزات", emoji: "🍌" },
      car: { singular: "سيارة", plural: "سيارات", emoji: "🚗" },
      dog: { singular: "كلب", plural: "كلاب", emoji: "🐶" },
      cat: { singular: "قطة", plural: "قطط", emoji: "🐱" },
    }
  },
  de: {
    start: "Spiel starten",
    howMany: (obj: string) => `Wie viele ${obj}?`,
    correct: "Richtig!",
    tryAgain: "Versuch es nochmal!",
    next: "Weiter",
    score: "Punkte",
    level: "Level",
    levelUp: "Levelaufstieg!",
    objects: {
      apple: { singular: "Apfel", plural: "Äpfel", emoji: "🍎" },
      banana: { singular: "Banane", plural: "Bananen", emoji: "🍌" },
      car: { singular: "Auto", plural: "Autos", emoji: "🚗" },
      dog: { singular: "Hund", plural: "Hunde", emoji: "🐶" },
      cat: { singular: "Katze", plural: "Katzen", emoji: "🐱" },
    }
  }
};

const generateChoices = (correct: number, max: number = 20) => {
  const choices = new Set<number>([correct]);
  const safeMax = Math.max(max, 5); // Ensure we have enough numbers to pick from
  while (choices.size < 3) {
    let randomNum = Math.floor(Math.random() * safeMax) + 1;
    if (randomNum !== correct) {
      choices.add(randomNum);
    }
  }
  return Array.from(choices).sort(() => Math.random() - 0.5);
};

export default function App() {
  const [language, setLanguage] = useState<Language | null>(null);
  const [phase, setPhase] = useState<'menu' | 'intro' | 'counting' | 'question' | 'celebration' | 'levelUp'>('menu');
  
  // Game State
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [progress, setProgress] = useState(0); // Tracks correct answers in current level
  
  // Round State
  const [targetNumber, setTargetNumber] = useState(1);
  const [currentObject, setCurrentObject] = useState<ObjectType>('apple');
  const [countedObjects, setCountedObjects] = useState(0);
  const [choices, setChoices] = useState<number[]>([]);
  const [wrongAnswers, setWrongAnswers] = useState<number[]>([]);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const speak = (text: string, lang: Language) => {
    if (!window.speechSynthesis) return;
    
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    
    const langMap = {
      en: 'en-US',
      ar: 'ar-SA',
      de: 'de-DE'
    };
    
    utterance.lang = langMap[lang];
    utterance.rate = 0.8;
    utterance.pitch = 1.2;
    
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  const startGame = (lang: Language) => {
    setLanguage(lang);
    setScore(0);
    setLevel(1);
    setProgress(0);
    startNewRound(lang, 1);
  };

  const startNewRound = (lang: Language = language!, currentLevel: number = level) => {
    // Increase difficulty based on level (Level 1: 1-5, Level 2: 1-10, Level 3: 1-15, Level 4+: 1-20)
    const currentMax = Math.min(currentLevel * 5, 20);
    const num = Math.floor(Math.random() * currentMax) + 1;
    
    const objects: ObjectType[] = ['apple', 'banana', 'car', 'dog', 'cat'];
    const obj = objects[Math.floor(Math.random() * objects.length)];
    
    setTargetNumber(num);
    setCurrentObject(obj);
    setCountedObjects(0);
    setChoices(generateChoices(num, currentMax));
    setWrongAnswers([]);
    setPhase('intro');
  };

  useEffect(() => {
    if (phase === 'intro' && language) {
      const objName = targetNumber === 1 
        ? dictionary[language].objects[currentObject].singular 
        : dictionary[language].objects[currentObject].plural;
      
      speak(`${targetNumber} ${objName}`, language);
      
      const timer = setTimeout(() => {
        setPhase('counting');
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [phase, targetNumber, language, currentObject]);

  useEffect(() => {
    if (phase === 'counting' && language) {
      if (countedObjects < targetNumber) {
        // Faster counting if there are many objects
        const delay = targetNumber > 10 ? 800 : 1200;
        const timer = setTimeout(() => {
          setCountedObjects(prev => prev + 1);
          speak((countedObjects + 1).toString(), language);
        }, delay);
        return () => clearTimeout(timer);
      } else {
        const timer = setTimeout(() => {
          const objName = targetNumber === 1 
            ? dictionary[language].objects[currentObject].singular 
            : dictionary[language].objects[currentObject].plural;
          speak(`${targetNumber} ${objName}`, language);
          
          setTimeout(() => {
            setPhase('question');
            speak(dictionary[language].howMany(objName), language);
          }, 2000);
        }, 1000);
        return () => clearTimeout(timer);
      }
    }
  }, [phase, countedObjects, targetNumber, language, currentObject]);

  const handleChoice = (choice: number) => {
    if (!language) return;
    
    if (choice === targetNumber) {
      // Calculate points based on mistakes (10 for first try, 5 for second, 2 for third)
      const points = wrongAnswers.length === 0 ? 10 : wrongAnswers.length === 1 ? 5 : 2;
      setScore(s => s + points);
      
      const newProgress = progress + 1;
      
      // Level up after 3 correct answers
      if (newProgress >= 3) {
        setPhase('levelUp');
        setLevel(l => l + 1);
        setProgress(0);
        confetti({
          particleCount: 300,
          spread: 120,
          origin: { y: 0.5 },
          colors: ['#FFD700', '#FF8C00', '#FF1493', '#00BFFF', '#32CD32']
        });
        speak(dictionary[language].levelUp, language);
      } else {
        setPhase('celebration');
        setProgress(newProgress);
        confetti({
          particleCount: 200,
          spread: 90,
          origin: { y: 0.6 },
          colors: ['#FFC107', '#FF4081', '#00BCD4', '#4CAF50']
        });
        speak(dictionary[language].correct, language);
      }
    } else {
      if (!wrongAnswers.includes(choice)) {
        setWrongAnswers(prev => [...prev, choice]);
      }
      speak(dictionary[language].tryAgain, language);
    }
  };

  if (phase === 'menu') {
    return (
      <div className="min-h-screen bg-sky-100 flex flex-col items-center justify-center p-4 font-sans">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white rounded-3xl shadow-xl p-8 max-w-md w-full text-center"
        >
          <h1 className="text-4xl font-bold text-indigo-600 mb-8">1, 2, 3... Count!</h1>
          <div className="space-y-4">
            <button 
              onClick={() => startGame('en')}
              className="w-full py-4 bg-blue-500 hover:bg-blue-600 text-white rounded-2xl text-2xl font-bold transition-transform hover:scale-105 active:scale-95"
            >
              English
            </button>
            <button 
              onClick={() => startGame('ar')}
              className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl text-2xl font-bold transition-transform hover:scale-105 active:scale-95"
              dir="rtl"
            >
              العربية
            </button>
            <button 
              onClick={() => startGame('de')}
              className="w-full py-4 bg-amber-500 hover:bg-amber-600 text-white rounded-2xl text-2xl font-bold transition-transform hover:scale-105 active:scale-95"
            >
              Deutsch
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  const getObjectName = () => {
    if (!language) return '';
    return targetNumber === 1 
      ? dictionary[language].objects[currentObject].singular 
      : dictionary[language].objects[currentObject].plural;
  };

  const emoji = language ? dictionary[language].objects[currentObject].emoji : '';
  const itemSizeClass = targetNumber > 10 ? 'text-4xl p-2' : 'text-6xl p-4';

  return (
    <div className="min-h-screen bg-sky-100 flex flex-col items-center justify-center p-4 font-sans overflow-hidden" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      {/* Header controls */}
      <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-10">
        <div className="flex gap-4 items-center">
          <button 
            onClick={() => setPhase('menu')}
            className="p-3 bg-white/50 hover:bg-white rounded-full shadow-sm transition-colors"
          >
            <RefreshCw className="w-6 h-6 text-slate-600" />
          </button>
          
          {language && (
            <div className="flex gap-3 md:gap-4 bg-white/80 px-3 py-2 md:px-4 md:py-2 rounded-2xl shadow-sm font-bold text-sm md:text-lg text-slate-700">
              <div className="flex items-center gap-1 md:gap-2">
                <Star className="w-4 h-4 md:w-5 md:h-5 text-amber-500 fill-amber-500" />
                <span>{dictionary[language].level} {level}</span>
              </div>
              <div className="w-px bg-slate-300"></div>
              <div className="flex items-center gap-1 md:gap-2 text-indigo-600">
                <span>{dictionary[language].score}: {score}</span>
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-2">
          <button 
            onClick={() => {
              if (phase === 'intro') speak(`${targetNumber} ${getObjectName()}`, language!);
              else if (phase === 'question') speak(dictionary[language!].howMany(getObjectName()), language!);
            }}
            className={`p-3 rounded-full shadow-sm transition-colors ${isSpeaking ? 'bg-indigo-100 text-indigo-600' : 'bg-white/50 hover:bg-white text-slate-600'}`}
          >
            <Volume2 className="w-6 h-6" />
          </button>
        </div>
      </div>

      <div className="w-full max-w-5xl flex flex-col items-center justify-center flex-1 mt-16">
        
        <AnimatePresence mode="wait">
          {/* Intro Phase */}
          {phase === 'intro' && (
            <motion.div
              key="intro"
              initial={{ scale: 0, opacity: 0, rotate: -10 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              exit={{ scale: 0, opacity: 0, rotate: 10 }}
              transition={{ type: 'spring', bounce: 0.5, duration: 0.8 }}
              className="flex flex-col items-center"
            >
              <div className="text-[12rem] md:text-[15rem] font-black text-indigo-600 drop-shadow-2xl leading-none">
                {targetNumber}
              </div>
              <div className="text-6xl mt-4">
                {emoji}
              </div>
            </motion.div>
          )}

          {/* Counting Phase */}
          {phase === 'counting' && (
            <motion.div 
              key="counting"
              className="flex flex-wrap justify-center gap-4 md:gap-6 p-4 md:p-8 max-w-4xl"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {Array.from({ length: countedObjects }).map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ scale: 0, y: 50 }}
                  animate={{ scale: 1, y: 0 }}
                  transition={{ type: 'spring', bounce: 0.6 }}
                  className={`bg-white rounded-2xl shadow-lg flex items-center justify-center ${itemSizeClass}`}
                >
                  {emoji}
                </motion.div>
              ))}
            </motion.div>
          )}

          {/* Question Phase */}
          {phase === 'question' && (
            <motion.div 
              key="question"
              className="flex flex-col items-center w-full"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <h2 className="text-4xl md:text-5xl font-bold text-slate-800 mb-8 text-center">
                {dictionary[language!].howMany(getObjectName())}
              </h2>
              
              <div className="flex flex-wrap justify-center gap-3 md:gap-4 mb-12 max-w-3xl">
                {Array.from({ length: targetNumber }).map((_, i) => (
                  <div key={i} className={`bg-white rounded-xl shadow-sm flex items-center justify-center ${targetNumber > 10 ? 'text-3xl p-2' : 'text-5xl p-3'}`}>
                    {emoji}
                  </div>
                ))}
              </div>

              <div className="flex gap-4 md:gap-6 justify-center w-full max-w-2xl px-4">
                {choices.map((choice) => {
                  const isWrong = wrongAnswers.includes(choice);
                  return (
                    <motion.button
                      key={choice}
                      whileHover={!isWrong ? { scale: 1.05 } : {}}
                      whileTap={!isWrong ? { scale: 0.95 } : {}}
                      onClick={() => !isWrong && handleChoice(choice)}
                      className={`relative flex-1 aspect-square max-w-[140px] rounded-3xl shadow-xl border-4 flex items-center justify-center text-5xl md:text-7xl font-black transition-all duration-300 ${
                        isWrong 
                          ? 'bg-slate-100 border-slate-300 text-slate-400 cursor-not-allowed scale-95' 
                          : 'bg-white border-indigo-100 text-indigo-600 hover:border-indigo-400 hover:bg-indigo-50'
                      }`}
                    >
                      <span className={isWrong ? 'opacity-50' : ''}>
                        {choice}
                      </span>
                      {isWrong && (
                        <motion.div 
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          className="absolute inset-0 flex items-center justify-center"
                        >
                          <div className="w-3/4 h-2 md:h-3 bg-red-500 rotate-45 absolute rounded-full opacity-80"></div>
                          <div className="w-3/4 h-2 md:h-3 bg-red-500 -rotate-45 absolute rounded-full opacity-80"></div>
                        </motion.div>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* Celebration Phase */}
          {phase === 'celebration' && (
            <motion.div 
              key="celebration"
              className="flex flex-col items-center"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
            >
              <motion.div
                animate={{ 
                  rotate: [0, -10, 10, -10, 10, 0],
                  scale: [1, 1.1, 1.1, 1.1, 1.1, 1]
                }}
                transition={{ duration: 1, repeat: Infinity, repeatDelay: 1 }}
                className="text-[10rem] md:text-[12rem] font-black text-emerald-500 drop-shadow-2xl mb-4 leading-none"
              >
                {targetNumber}
              </motion.div>
              
              <div className="text-6xl mb-8">
                {emoji}
              </div>
              
              <h2 className="text-5xl md:text-6xl font-bold text-emerald-600 mb-12 text-center">
                {dictionary[language!].correct}
              </h2>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => startNewRound()}
                className="flex items-center gap-4 px-10 py-5 md:px-12 md:py-6 bg-indigo-500 hover:bg-indigo-600 text-white rounded-full text-3xl md:text-4xl font-bold shadow-xl transition-colors"
              >
                {dictionary[language!].next}
                <ArrowRight size={40} className={language === 'ar' ? 'rotate-180' : ''} />
              </motion.button>
            </motion.div>
          )}

          {/* Level Up Phase */}
          {phase === 'levelUp' && (
            <motion.div 
              key="levelUp"
              className="flex flex-col items-center"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
            >
              <motion.div
                animate={{ 
                  rotate: [0, -10, 10, -10, 10, 0],
                  scale: [1, 1.2, 1.2, 1.2, 1.2, 1]
                }}
                transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 0.5 }}
                className="mb-8"
              >
                <Star className="w-40 h-40 md:w-48 md:h-48 text-amber-400 fill-amber-400 drop-shadow-2xl" />
              </motion.div>
              
              <h2 className="text-5xl md:text-7xl font-black text-amber-500 mb-4 text-center drop-shadow-lg">
                {dictionary[language!].levelUp}
              </h2>
              
              <div className="text-3xl md:text-4xl font-bold text-slate-600 mb-12">
                {dictionary[language!].level} {level}
              </div>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => startNewRound()}
                className="flex items-center gap-4 px-10 py-5 md:px-12 md:py-6 bg-indigo-500 hover:bg-indigo-600 text-white rounded-full text-3xl md:text-4xl font-bold shadow-xl transition-colors"
              >
                {dictionary[language!].next}
                <ArrowRight size={40} className={language === 'ar' ? 'rotate-180' : ''} />
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
