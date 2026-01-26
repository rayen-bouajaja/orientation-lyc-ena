import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  yearOptions,
  secondYearSections,
  bacSections,
  universityPaths,
  riasecQuestions,
  riasecTypes,
  sectionRecommendations
} from './data/academicData'

function App() {
  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    year: '',
    section: '',
    score: 12
  })
  const [riasecAnswers, setRiasecAnswers] = useState({})
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [results, setResults] = useState(null)

  const totalSteps = 4

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleRiasecAnswer = (questionId, value) => {
    setRiasecAnswers(prev => ({ ...prev, [questionId]: value }))
    if (currentQuestion < riasecQuestions.length - 1) {
      setTimeout(() => setCurrentQuestion(currentQuestion + 1), 300)
    }
  }

  const calculateResults = () => {
    // Calculate RIASEC scores
    const scores = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 }
    riasecQuestions.forEach(q => {
      if (riasecAnswers[q.id]) {
        scores[q.type] += riasecAnswers[q.id]
      }
    })

    // Get top 2 types
    const sortedTypes = Object.entries(scores)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2)
      .map(([type]) => type)

    const topCode = sortedTypes.join('')
    const recommendations = sectionRecommendations[topCode] || sectionRecommendations[sortedTypes[0]] || ['sc_exp']

    setResults({
      riasecScores: scores,
      topTypes: sortedTypes,
      recommendedSections: recommendations,
      userSection: formData.section,
      userScore: formData.score
    })
    setCurrentStep(5)
  }

  const pageVariants = {
    initial: { opacity: 0, x: 50 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -50 }
  }

  return (
    <div className="min-h-screen p-4 flex items-center justify-center">
      <div className="w-full max-w-2xl">

        {/* Progress Indicator */}
        {currentStep <= 4 && (
          <div className="flex justify-center gap-3 mb-6">
            {[1, 2, 3, 4].map(step => (
              <div
                key={step}
                className={`h-2 flex-1 max-w-16 rounded-full transition-all duration-500 ${
                  step === currentStep
                    ? 'bg-white scale-110 shadow-lg'
                    : step < currentStep
                      ? 'bg-white/70'
                      : 'bg-white/30'
                }`}
              />
            ))}
          </div>
        )}

        <AnimatePresence mode="wait">
          {/* Step 1: Welcome */}
          {currentStep === 1 && (
            <motion.div
              key="step1"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.3 }}
              className="glass rounded-3xl p-8 shadow-2xl"
            >
              {/* Logo */}
              <div className="text-center mb-8">
                <div className="w-24 h-24 mx-auto bg-gradient-to-br from-lycena-green to-lycena-pink rounded-2xl flex items-center justify-center mb-4 shadow-lg transform hover:scale-105 transition-transform">
                  <span className="text-5xl">🎓</span>
                </div>
                <h1 className="text-3xl font-bold text-navy-900 mb-2">مرحباً بك!</h1>
                <p className="text-gray-600 text-lg">لنبدأ رحلتك نحو التوجيه الصحيح</p>
              </div>

              <div className="space-y-6">
                {/* Name Input */}
                <div className="relative">
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    الاسم الكامل (اختياري)
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      placeholder="مثال: أحمد بن محمد"
                      className="w-full pr-12 pl-4 py-4 rounded-xl border-2 border-gray-200 focus:border-lycena-green focus:ring-4 focus:ring-lycena-green/20 transition-all text-right text-lg outline-none"
                    />
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 text-2xl">
                      👤
                    </div>
                  </div>
                </div>

                {/* Email with Gift Highlight */}
                <div className="relative bg-gradient-to-r from-lycena-pink/10 to-lycena-green/10 p-6 rounded-2xl border-2 border-lycena-green/40">
                  <div className="absolute -top-3 right-4 bg-lycena-pink text-white px-4 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-md">
                    <span>🎁</span>
                    <span>هدية مجانية</span>
                  </div>

                  <label className="block text-sm font-bold text-gray-700 mb-2 mt-2">
                    البريد الإلكتروني
                  </label>
                  <p className="text-xs text-gray-600 mb-3">
                    احصل على دليل التوجيه الكامل PDF فور إتمام الاختبار
                  </p>
                  <div className="relative">
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      placeholder="example@email.com"
                      className="w-full pr-12 pl-4 py-4 rounded-xl border-2 border-lycena-green focus:border-lycena-pink focus:ring-4 focus:ring-lycena-pink/20 transition-all text-left text-lg outline-none"
                      dir="ltr"
                    />
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 text-2xl">
                      ✉️
                    </div>
                  </div>
                </div>

                {/* Next Button */}
                <button
                  onClick={handleNext}
                  className="w-full bg-gradient-to-r from-lycena-green to-lycena-pink text-white py-5 rounded-xl font-bold text-xl shadow-lg hover:shadow-2xl hover:scale-[1.02] transition-all flex items-center justify-center gap-3"
                >
                  <span>التالي</span>
                  <span className="text-2xl">←</span>
                </button>

                {/* Privacy Note */}
                <p className="text-xs text-center text-gray-500">
                  🔒 بياناتك آمنة ولن يتم مشاركتها مع أي طرف ثالث
                </p>
              </div>
            </motion.div>
          )}

          {/* Step 2: Academic Info */}
          {currentStep === 2 && (
            <motion.div
              key="step2"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.3 }}
              className="glass rounded-3xl p-8 shadow-2xl"
            >
              <h2 className="text-2xl font-bold text-navy-900 mb-6 text-center">
                📚 معلوماتك الدراسية
              </h2>

              {/* Year Selection */}
              <div className="mb-8">
                <label className="block text-sm font-bold text-gray-700 mb-4">
                  السنة الدراسية الحالية
                </label>
                <div className="grid grid-cols-3 gap-4">
                  {yearOptions.map(item => (
                    <button
                      key={item.year}
                      onClick={() => setFormData({...formData, year: item.year, section: ''})}
                      className={`p-4 md:p-6 rounded-2xl border-2 transition-all transform hover:scale-105 ${
                        formData.year === item.year
                          ? 'bg-gradient-to-br from-lycena-green to-lycena-pink text-white border-transparent shadow-xl scale-105'
                          : 'bg-white border-gray-200 hover:border-lycena-green'
                      }`}
                    >
                      <div className="text-4xl md:text-5xl mb-2">{item.icon}</div>
                      <div className="font-bold text-sm md:text-lg mb-1">{item.label}</div>
                      <div className={`text-xs md:text-sm ${formData.year === item.year ? 'text-white/90' : 'text-gray-500'}`}>
                        {item.desc}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Section Selection for Year 2 */}
              {formData.year === '2' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mb-8"
                >
                  <label className="block text-sm font-bold text-gray-700 mb-4">
                    الشعبة الحالية (السنة الثانية)
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {secondYearSections.map(section => (
                      <button
                        key={section.id}
                        onClick={() => setFormData({...formData, section: section.id})}
                        className={`p-5 rounded-xl border-2 transition-all ${
                          formData.section === section.id
                            ? 'bg-lycena-green text-white border-lycena-green shadow-lg scale-105'
                            : 'bg-white border-gray-200 hover:border-lycena-green'
                        }`}
                      >
                        <div className="text-4xl mb-2">{section.icon}</div>
                        <div className="font-bold text-sm">{section.label}</div>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Section Selection for Year 3 */}
              {formData.year === '3' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mb-8"
                >
                  <label className="block text-sm font-bold text-gray-700 mb-4">
                    شعبة البكالوريا (السنة الثالثة)
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {bacSections.map(section => (
                      <button
                        key={section.id}
                        onClick={() => setFormData({...formData, section: section.id})}
                        className={`p-4 rounded-xl border-2 transition-all ${
                          formData.section === section.id
                            ? 'bg-lycena-green text-white shadow-lg scale-105'
                            : 'bg-white border-gray-200 hover:border-lycena-green'
                        }`}
                      >
                        <div className="text-3xl mb-2">{section.icon}</div>
                        <div className="font-bold text-xs">{section.label}</div>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Score Slider */}
              {(formData.year === '2' || formData.year === '3') && formData.section && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mb-8"
                >
                  <label className="block text-sm font-bold text-gray-700 mb-4">
                    الصيغة الإجمالية (Score) الحالية
                  </label>
                  <div className="bg-gradient-to-r from-gray-50 to-gray-100 p-6 rounded-2xl">
                    <input
                      type="range"
                      min="0"
                      max="20"
                      step="0.5"
                      value={formData.score}
                      onChange={(e) => setFormData({...formData, score: parseFloat(e.target.value)})}
                      className="w-full mb-4 cursor-pointer"
                    />
                    <div className="text-center">
                      <div className="text-6xl font-bold bg-gradient-to-r from-lycena-green to-lycena-pink bg-clip-text text-transparent mb-2">
                        {formData.score}
                      </div>
                      <div className="text-sm text-gray-600">من 20</div>
                    </div>
                    <div className="mt-4 bg-blue-50 border border-blue-200 p-3 rounded-lg">
                      <p className="text-xs text-blue-700">
                        ℹ️ الصيغة الإجمالية (FG) = مجموع (العدد × الضارب) ÷ مجموع الضوارب
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Navigation */}
              <div className="flex gap-4">
                <button
                  onClick={handleBack}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-4 rounded-xl font-bold transition-all"
                >
                  رجوع
                </button>
                <button
                  onClick={handleNext}
                  disabled={!formData.year || (formData.year !== '1' && !formData.section)}
                  className="flex-1 bg-gradient-to-r from-lycena-green to-lycena-pink text-white py-4 rounded-xl font-bold shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  التالي
                </button>
              </div>
            </motion.div>
          )}

          {/* Step 3: RIASEC Test */}
          {currentStep === 3 && (
            <motion.div
              key="step3"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.3 }}
              className="glass rounded-3xl p-8 shadow-2xl"
            >
              <h2 className="text-2xl font-bold text-navy-900 mb-2 text-center">
                🧠 اختبار الشخصية المهنية
              </h2>
              <p className="text-gray-600 text-center mb-6">
                أجب عن الأسئلة التالية لاكتشاف ميولك المهنية
              </p>

              {/* Progress */}
              <div className="mb-6">
                <div className="flex justify-between text-sm text-gray-500 mb-2">
                  <span>السؤال {currentQuestion + 1} من {riasecQuestions.length}</span>
                  <span>{Math.round(((currentQuestion + 1) / riasecQuestions.length) * 100)}%</span>
                </div>
                <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-lycena-green to-lycena-pink"
                    initial={{ width: 0 }}
                    animate={{ width: `${((currentQuestion + 1) / riasecQuestions.length) * 100}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
              </div>

              {/* Current Question */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentQuestion}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="bg-gradient-to-br from-navy-900/5 to-lycena-green/5 p-6 rounded-2xl mb-6"
                >
                  <p className="text-xl font-bold text-navy-900 text-center mb-6">
                    {riasecQuestions[currentQuestion].text}
                  </p>

                  <div className="flex justify-center gap-2 md:gap-4">
                    {[
                      { value: 1, label: 'أبداً', emoji: '😐' },
                      { value: 2, label: 'قليلاً', emoji: '🙂' },
                      { value: 3, label: 'أحياناً', emoji: '😊' },
                      { value: 4, label: 'غالباً', emoji: '😄' },
                      { value: 5, label: 'دائماً', emoji: '🤩' }
                    ].map(option => (
                      <button
                        key={option.value}
                        onClick={() => handleRiasecAnswer(riasecQuestions[currentQuestion].id, option.value)}
                        className={`p-3 md:p-4 rounded-xl border-2 transition-all transform hover:scale-110 min-w-[60px] ${
                          riasecAnswers[riasecQuestions[currentQuestion].id] === option.value
                            ? 'bg-lycena-green text-white border-lycena-green shadow-lg'
                            : 'bg-white border-gray-200 hover:border-lycena-green'
                        }`}
                      >
                        <div className="text-2xl mb-1">{option.emoji}</div>
                        <div className="text-xs font-bold">{option.label}</div>
                      </button>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Navigation */}
              <div className="flex gap-4">
                <button
                  onClick={() => currentQuestion > 0 ? setCurrentQuestion(currentQuestion - 1) : handleBack()}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-4 rounded-xl font-bold transition-all"
                >
                  {currentQuestion > 0 ? 'السؤال السابق' : 'رجوع'}
                </button>
                {currentQuestion === riasecQuestions.length - 1 && Object.keys(riasecAnswers).length === riasecQuestions.length && (
                  <button
                    onClick={handleNext}
                    className="flex-1 bg-gradient-to-r from-lycena-green to-lycena-pink text-white py-4 rounded-xl font-bold shadow-lg hover:shadow-xl transition-all"
                  >
                    عرض النتائج
                  </button>
                )}
              </div>
            </motion.div>
          )}

          {/* Step 4: Confirmation */}
          {currentStep === 4 && (
            <motion.div
              key="step4"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.3 }}
              className="glass rounded-3xl p-8 shadow-2xl text-center"
            >
              <div className="w-24 h-24 mx-auto bg-gradient-to-br from-lycena-green to-lycena-pink rounded-full flex items-center justify-center mb-6 shadow-lg">
                <span className="text-5xl">✨</span>
              </div>

              <h2 className="text-2xl font-bold text-navy-900 mb-4">
                رائع! أنت جاهز لاكتشاف نتائجك
              </h2>

              <p className="text-gray-600 mb-8">
                سنقوم الآن بتحليل إجاباتك ومطابقتها مع الشعب المناسبة لك
              </p>

              <div className="bg-gradient-to-r from-navy-900/5 to-lycena-green/5 p-6 rounded-2xl mb-8">
                <h3 className="font-bold text-navy-900 mb-4">ملخص معلوماتك:</h3>
                <div className="space-y-2 text-right">
                  {formData.name && <p>👤 الاسم: {formData.name}</p>}
                  <p>📅 السنة: {yearOptions.find(y => y.year === formData.year)?.label || 'الأولى ثانوي'}</p>
                  {formData.section && (
                    <p>📚 الشعبة: {[...secondYearSections, ...bacSections].find(s => s.id === formData.section)?.label}</p>
                  )}
                  {formData.section && <p>📊 الصيغة الإجمالية: {formData.score}/20</p>}
                </div>
              </div>

              <button
                onClick={calculateResults}
                className="w-full bg-gradient-to-r from-lycena-green to-lycena-pink text-white py-5 rounded-xl font-bold text-xl shadow-lg hover:shadow-2xl hover:scale-[1.02] transition-all flex items-center justify-center gap-3"
              >
                <span>🎯</span>
                <span>اكتشف نتائجك الآن</span>
              </button>
            </motion.div>
          )}

          {/* Step 5: Results */}
          {currentStep === 5 && results && (
            <motion.div
              key="step5"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {/* Header Card */}
              <div className="glass rounded-3xl p-8 shadow-2xl text-center">
                <div className="w-20 h-20 mx-auto bg-gradient-to-br from-lycena-green to-lycena-pink rounded-full flex items-center justify-center mb-4 shadow-lg">
                  <span className="text-4xl">🎉</span>
                </div>
                <h1 className="text-3xl font-bold text-navy-900 mb-2">نتائج التحليل</h1>
                <p className="text-gray-600">بناءً على إجاباتك، إليك تحليل شخصيتك المهنية</p>
              </div>

              {/* RIASEC Results */}
              <div className="glass rounded-3xl p-8 shadow-2xl">
                <h2 className="text-xl font-bold text-navy-900 mb-6 flex items-center gap-2">
                  <span>🧠</span>
                  <span>نمط شخصيتك المهنية</span>
                </h2>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                  {results.topTypes.map((type, index) => (
                    <div
                      key={type}
                      className={`p-4 rounded-xl ${index === 0 ? 'bg-gradient-to-br from-lycena-green to-lycena-pink text-white col-span-2 md:col-span-1' : 'bg-gray-100'}`}
                    >
                      <div className="text-3xl mb-2">{riasecTypes[type].icon}</div>
                      <div className="font-bold">{riasecTypes[type].name}</div>
                      <div className={`text-sm ${index === 0 ? 'text-white/80' : 'text-gray-500'}`}>
                        {riasecTypes[type].description}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Score bars */}
                <div className="space-y-3">
                  {Object.entries(results.riasecScores)
                    .sort((a, b) => b[1] - a[1])
                    .map(([type, score]) => (
                      <div key={type} className="flex items-center gap-3">
                        <span className="text-xl w-8">{riasecTypes[type].icon}</span>
                        <span className="w-24 text-sm font-medium">{riasecTypes[type].name}</span>
                        <div className="flex-1 h-4 bg-gray-200 rounded-full overflow-hidden">
                          <motion.div
                            className={`h-full ${riasecTypes[type].color}`}
                            initial={{ width: 0 }}
                            animate={{ width: `${(score / 20) * 100}%` }}
                            transition={{ duration: 0.8, delay: 0.2 }}
                          />
                        </div>
                        <span className="w-8 text-sm text-gray-500">{score}</span>
                      </div>
                    ))}
                </div>
              </div>

              {/* Recommended Sections */}
              <div className="glass rounded-3xl p-8 shadow-2xl">
                <h2 className="text-xl font-bold text-navy-900 mb-6 flex items-center gap-2">
                  <span>🎯</span>
                  <span>الشعب المناسبة لك</span>
                </h2>

                <div className="grid gap-4">
                  {results.recommendedSections.map((sectionId, index) => {
                    const section = bacSections.find(s => s.id === sectionId)
                    if (!section) return null
                    return (
                      <motion.div
                        key={sectionId}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className={`p-4 rounded-xl border-2 flex items-center gap-4 ${
                          index === 0
                            ? 'border-lycena-green bg-gradient-to-r from-lycena-green/10 to-transparent'
                            : 'border-gray-200'
                        }`}
                      >
                        <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${section.color} flex items-center justify-center text-2xl text-white shadow-md`}>
                          {section.icon}
                        </div>
                        <div className="flex-1">
                          <div className="font-bold text-navy-900">{section.label}</div>
                          <div className="text-sm text-gray-500">
                            {index === 0 ? '⭐ الأنسب لشخصيتك' : 'خيار جيد أيضاً'}
                          </div>
                        </div>
                        {index === 0 && (
                          <div className="bg-lycena-green text-white px-3 py-1 rounded-full text-xs font-bold">
                            الأفضل
                          </div>
                        )}
                      </motion.div>
                    )
                  })}
                </div>
              </div>

              {/* University Paths */}
              {results.recommendedSections[0] && universityPaths[results.recommendedSections[0]] && (
                <div className="glass rounded-3xl p-8 shadow-2xl">
                  <h2 className="text-xl font-bold text-navy-900 mb-6 flex items-center gap-2">
                    <span>🏛️</span>
                    <span>الآفاق الجامعية</span>
                  </h2>

                  <div className="space-y-6">
                    {universityPaths[results.recommendedSections[0]].paths.map((category, idx) => (
                      <div key={idx}>
                        <h3 className="font-bold text-lycena-green mb-3">{category.category}</h3>
                        <div className="space-y-3">
                          {category.institutions.map((inst, instIdx) => (
                            <div key={instIdx} className="bg-gray-50 p-4 rounded-xl">
                              <div className="font-bold text-navy-900 mb-1">{inst.name}</div>
                              <div className="text-sm text-gray-600 mb-2">📍 {inst.locations.join(' • ')}</div>
                              <div className="text-sm text-gray-600 mb-2">🎓 {inst.degree}</div>
                              <div className="text-sm text-gray-500">📋 {inst.admission}</div>
                              {inst.specializations && (
                                <div className="mt-2 flex flex-wrap gap-2">
                                  {inst.specializations.slice(0, 4).map((spec, specIdx) => (
                                    <span key={specIdx} className="bg-lycena-green/10 text-lycena-green text-xs px-2 py-1 rounded-full">
                                      {spec}
                                    </span>
                                  ))}
                                  {inst.specializations.length > 4 && (
                                    <span className="text-xs text-gray-500">+{inst.specializations.length - 4} أخرى</span>
                                  )}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Disclaimer */}
                  <div className="mt-6 bg-amber-50 border border-amber-200 p-4 rounded-xl">
                    <p className="text-sm text-amber-800">
                      ⚠️ <strong>ملاحظة هامة:</strong> المعلومات من دليل التوجيه الجامعي 2025. قد تتغير بعض الشعب أو شروط القبول في سنة 2026. يُرجى التحقق من الدليل الرسمي عند التسجيل.
                    </p>
                  </div>
                </div>
              )}

              {/* Restart Button */}
              <div className="text-center">
                <button
                  onClick={() => {
                    setCurrentStep(1)
                    setFormData({ name: '', email: '', year: '', section: '', score: 12 })
                    setRiasecAnswers({})
                    setCurrentQuestion(0)
                    setResults(null)
                  }}
                  className="bg-white/80 hover:bg-white text-navy-900 px-8 py-3 rounded-xl font-bold shadow-md hover:shadow-lg transition-all"
                >
                  🔄 إعادة الاختبار
                </button>
              </div>

              {/* Footer */}
              <div className="text-center text-white/80 text-sm py-4">
                <p>Lycéena Academy © 2025</p>
                <p className="text-xs mt-1">نظام التوجيه المدرسي الذكي</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default App
