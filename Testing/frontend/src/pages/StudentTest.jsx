import { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/client';
import './StudentTest.css';

// ВЫНОСИМ КОМПОНЕНТ ВВОДА НА САМЫЙ ВЕРХ, ЧТОБЫ ОН БЫЛ СТАТИЧНЫМ
const InlineGap = ({ qIndex, width = '100px', hint = '', value, onChange }) => (
  <input
    type="text"
    className="inline-gap"
    value={value || ''}
    onChange={(e) => onChange(qIndex, e.target.value)}
    placeholder={hint || '...'}
    style={{
      width: width,
      padding: '4px 8px',
      border: '1px solid #e26748',
      borderRadius: '4px',
      background: '#fff8f6',
      color: '#333',
      fontWeight: 'bold',
      textAlign: 'center',
      margin: '0 4px',
      outline: 'none'
    }}
  />
);

const SECTIONS = ['Reading', 'Use of English', 'Writing', 'Listening'];

const CONTENT_DATA = {
  'Reading-1': {
    instruction: "For questions 1 – 4, read the text below and decide which answer best fits each gap.",
    text: `Genealogy is a branch of history. It concerns family history, (1)________ than the national or world history studied at school. It doesn't merely involve drawing a family tree, however – tracing your family history can also (2)________ in learning about your roots and your identity. The internet enables millions of people worldwide to (3)________ information about their family history, without great (4)________ .`,
    inlineInputs: false
  },
  'Reading-5': {
    instruction: "You are going to read an extract from a novel in which a young woman called Caitlin talks about her life on an island. For question 1, choose the answer which you think fits best according to the text.",
    text: `We live on the island of Hale. It's about four kilometres long and two kilometres wide at its broadest point, and it's joined to the mainland by a causeway called the Stand - a narrow road built across the mouth of the river which separates us from the rest of the country. Most of the time you wouldn't know we're on an island because the river mouth between us and the mainland is just a vast stretch of tall grasses and brown mud. But when there's a high tide and the water rises a half a metre or so above the road and nothing can pass until the tide goes out again a few hours later, then you know it's an island.`
  },
  'Reading-6': {
    instruction: "You are going to read an extra from a newspaper article in which a former ballet dancer talks about the physical demands of the job. One sentence has been removed from the article. Choose the sentence which fits the gap (1). There are two extra sentences which you do not need to use.",
    text: `**Good preparation leads to success in ballet dancing**\n\nA former classical ballet dancer explains what ballet training actually involves.\n\nWhat we ballet dancers do is instinctive, but instinct learnt through a decade of training. A dancer's life is hard to understand, and easy to misinterpret. Many a poet and novelist has tried to do so, but even they have chosen to interpret all the hard work and physical discipline as obsessive. And so the idea persists that dancers spend every waking hour in pain, bodies at breaking point, their smiles a pretence.\n\nAs a former dancer in the Royal Ballet Company here in Britain, I would beg to question this. 1_________. With expert teaching and daily practice, its various demands are easily within the capacity of the healthy human body. Contrary to popular belief, there is no need to break bones or tear muscles to achieve ballet positions. It is simply a question of sufficient conditioning of the muscular system.`
  },
  'Reading-7': {
    instruction: "You are going to read a newspaper article about a young professional footballer. For text A choose from the questions. Some questions may not be suitable for the text.",
    text: `A: It's my first time driving to Chelsea's training ground and I turn off slightly too early at the London University playing fields. Had he accepted football's rejections in his early teenage years, it is exactly the sort of ground Duncan Williams would have found himself running around on at weekends. At his current age of 18, he would have been a bright first-year undergraduate mixing his academic studies with a bit of football, rugby and cricket, given his early talent in all these sports. However, Duncan undoubtedly took the right path. Instead of studying, he is sitting with his father Gavin in one of the interview rooms at Chelsea's training base reflecting on Saturday's match against Manchester City. Such has been his rise to fame that it is with some disbelief that you listen to him describing how his career was nearly all over before it began.`
  },
  'Use of English-2': {
    instruction: "For questions 5 – 7, read the text below and think of the word which best fits each gap. Use only one word in each gap.",
    title: "Motorbike stunt rider",
    text: `I work as a motorbike stunt rider – that is, I do tricks on my motorbike at shows. The Le Mans race track in France was (5)___________ I first saw some guys doing motorbike stunts. I'd never seen anyone riding a motorbike using just the back wheel before and I was (6) ___________ impressed I went straight home and taught (7)___________ to do the same. It wasn't very long before I began to earn my living at shows performing my own motorbike stunts.`,
    inlineInputs: true 
  },
  'Use of English-3': {
    instruction: "For questions 8 – 9, read the text below. Use the word given in capitals in brackets to form a word that fits in the gap in the same line.",
    title: "An incredible vegetable",
    text: `Garlic, a member of the Liliacaea family which also includes onions, is commonly used in cooking all around the world. China is currently the largest (8) …….... (PRODUCT) of garlic, which is particularly associated with the dishes of northern Africa and southern Europe. It is native to central Asia and has long had a history as a health-giving food, used both to prevent and cure (9) …….... (ILL). In Ancient Egypt, workers building the pyramids were given garlic to keep them strong, while Olympic athletes in Greece ate it to increase their resistance to infection.`,
    inlineInputs: true 
  }
};

const LISTENING_CONTENT = {
  1: { instruction: "You will hear people talking. For question 1, choose the best answer.", numbers: [1], text: "" },
  2: { instruction: "You will hear a woman called Angela Thomas, who works for a wildlife organisation, talking about the spectacled bear. For questions 2 – 5, complete the sentences with a word or short phrase.", title: "Spectacled Bears", numbers: [2, 3, 4, 5], text: "" },
  3: { instruction: "You will hear one short extract in which person is talking about he visits to a city. For question 6, choose what speaker liked most about the city he visited. There are three extra letters which you do not need to use.", numbers: [6], text: "" },
  4: { instruction: "You will hear part of a radio interview with a woman called Rachel Reed, who works in a commercial art gallery, a shop which sells works of art. For question 7, choose the best answer.", numbers: [7], text: "" }
};

export default function StudentTest() {
  const { id } = useParams();

  const [test, setTest] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [currentStep, setCurrentStep] = useState(0);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id || id === 'undefined') {
      setError('Ошибка: Ссылка на тест недействительна (отсутствует ID). Вернитесь на главную.');
      setLoading(false);
      return;
    }

    api.get(`/test/${id}`)
      .then((r) => {
        setTest(r.data);
        setAnswers(new Array(r.data.questions?.length || 0).fill(''));
      })
      .catch(() => setError('Тест не найден или ссылка недействительна'))
      .finally(() => setLoading(false));
  }, [id]);

  const sectionData = useMemo(() => {
    if (!test || !test.questions) return [];

    return SECTIONS.map(sec => {
      const rawQuestions = (test.questions || [])
        .map((q, index) => ({ ...q, globalIndex: index }))
        .filter(q => q.section === sec);

      if (rawQuestions.length === 0) return null;

      if (sec === 'Reading' || sec === 'Listening' || sec === 'Use of English') {
        const partsMap = {};
        rawQuestions.forEach(q => {
          const partNum = q.part || 1;
          if (!partsMap[partNum]) partsMap[partNum] = [];
          partsMap[partNum].push(q);
        });
        
        return {
          name: sec,
          parts: Object.keys(partsMap).sort((a,b) => a-b).map(pNum => ({
            partNumber: pNum,
            questions: partsMap[pNum]
          }))
        };
      }

      return { name: sec, questions: rawQuestions };
    }).filter(Boolean);
  }, [test]);

  const handleSelect = (index, value) => {
    setAnswers((prev) => {
      const copy = [...prev];
      copy[index] = value;
      return copy;
    });
  };

  const handleNext = () => {
    setError('');
    
    if (currentStep === 0) {
      if (!name.trim() || !email.trim()) {
        return setError('Пожалуйста, заполните имя и email');
      }
    }
    
    if (sectionData.length === 0) {
      return setError('В базе данных нет вопросов. Пожалуйста, запустите npm run seed.');
    }

    if (currentStep === sectionData.length) {
      handleSubmit();
    } else {
      setCurrentStep(prev => prev + 1);
      window.scrollTo(0, 0);
    }
  };

  const handleBack = () => {
    setError('');
    setCurrentStep(prev => prev - 1);
    window.scrollTo(0, 0);
  };

  const handleSubmit = async () => {
    if (!id || id === 'undefined') return;

    setSubmitting(true);
    try {
      await api.post('/submit', {
        testId: id,
        studentName: name.trim(),
        studentEmail: email.trim(),
        answers,
      });
      setCurrentStep(5); 
      window.scrollTo(0, 0);
    } catch (err) {
      setError(err.response?.data?.message || 'Ошибка отправки, попробуйте ещё раз');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>Загрузка...</div>;
  if (error && !test) return <div style={{ padding: 40, color: 'red', textAlign: 'center', fontWeight: 'bold' }}>{error}</div>;

  if (currentStep === 5) {
    return (
      <div className="student-test-wrapper">
        <div className="test-content">
          <div className="step-card success-card">
            <div className="success-icon">🎉</div>
            <h1 className="step-title">СПАСИБО, {name.toUpperCase()}!</h1>
            <p className="step-subtitle">
              Ваши ответы успешно отправлены. Преподаватель WakeUpEnglish свяжется с вами в ближайшее время.
            </p>
            <Link to="/" className="btn btn-primary" style={{ marginTop: '20px', textDecoration: 'none' }}>
              ВЕРНУТЬСЯ НА ГЛАВНУЮ
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const progressPercent = (currentStep / (sectionData.length || 1)) * 100;
  const currentSection = sectionData[currentStep - 1];

  const renderQuestion = (q, displayIndex, hideText = false) => {
    let displayText = q.questionText;
    
    if (hideText) {
      if (q.section === 'Reading' && q.part === 7) {
        const match = q.questionText.match(/Does the text.*?(?=\s*\(\d+\)|$)/);
        displayText = match ? match[0] : q.questionText;
      } else if (q.section === 'Reading' && q.part === 5) {
        displayText = "In the first paragraph, what is Caitlin's main point about the island?";
      } else if (q.section === 'Reading' && q.part === 6) {
        displayText = "Which sentence best fits the gap?";
      } else if (q.section === 'Reading' && q.part === 1) {
        displayText = `Вставьте пропущенное слово (${displayIndex}):`;
      }
    }

    if (!hideText) {
      displayText = displayText.replace(/^\d+\.\s*/, '');
    }

    return (
      <div key={q.globalIndex} className="question-block">
        <div className="question-text">
          {displayIndex}. {displayText}
        </div>
        
        {q.type === 'choice' && (
          <div className="options-grid">
            {q.options?.map((opt) => (
              <label key={opt} className={`option-label ${answers[q.globalIndex] === opt ? 'selected' : ''}`}>
                <input type="radio" className="option-radio" name={`q${q.globalIndex}`} value={opt} checked={answers[q.globalIndex] === opt} onChange={() => handleSelect(q.globalIndex, opt)} />
                {opt}
              </label>
            ))}
          </div>
        )}
        
        {q.type === 'gap' && !hideText && (
          <input type="text" className="text-input" value={answers[q.globalIndex] || ''} onChange={(e) => handleSelect(q.globalIndex, e.target.value)} placeholder={q.hint ? `Подсказка: ${q.hint}` : 'Введите слово...'} />
        )}
        
        {q.type === 'writing' && (
          <div style={{ marginTop: '16px' }}>
            <p style={{ fontWeight: 'bold', fontSize: '15px', marginBottom: '8px' }}>
              Write your answer in about 50 words.
            </p>
            <textarea className="text-input" rows={6} value={answers[q.globalIndex] || ''} onChange={(e) => handleSelect(q.globalIndex, e.target.value)} placeholder="Напишите ваш ответ..." style={{ resize: 'vertical' }} />
          </div>
        )}
      </div>
    );
  };

  const renderTextWithGaps = (text, partQuestions) => {
    const regex = /(\(\d+\)\s*[._\-…\s]{2,})/g;
    const parts = text.split(regex);
    
    return parts.map((part, idx) => {
      const match = part.match(/\((\d+)\)/);
      
      if (match && part.match(/[._\-…\s]{2,}/)) {
        const qNum = parseInt(match[1], 10);
        const question = partQuestions.find(q => q.globalIndex + 1 === qNum);
        
        if (question) {
          return (
            <span key={idx} style={{ display: 'inline-flex', alignItems: 'center', margin: '0 4px' }}>
              <b style={{ marginRight: '4px', color: '#e26748' }}>({qNum})</b>
              <InlineGap 
                qIndex={question.globalIndex} 
                hint={question.hint} 
                width="100px"
                value={answers[question.globalIndex]}
                onChange={handleSelect}
              />
            </span>
          );
        }
      }
      
      return (
        <span key={idx}>
          {part.split('**').map((chunk, i) => 
            i % 2 === 1 ? <b key={i}>{chunk}</b> : chunk
          )}
        </span>
      );
    });
  };

  return (
    <div className="student-test-wrapper">
      <header className="test-header">
        <div className="progress-container">
          <div style={{ marginBottom: 20 }}>
            <Link to="/" style={{ 
              display: 'inline-flex', alignItems: 'center', gap: '6px',
              color: '#9ca3af', textDecoration: 'none', fontSize: '13px',
              fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px',
              transition: 'color 0.2s'
            }}>
              ← На главную
            </Link>
          </div>

          <div className="progress-steps">
            <div className="progress-line-bg" />
            <div className="progress-line-fill" style={{ width: `${progressPercent}%` }} />
            
            {['Старт', ...sectionData.map(s => s.name)].map((label, idx) => (
              <div key={label} className="step-dot">
                <div className={`dot-circle ${idx === currentStep ? 'active' : ''} ${idx < currentStep ? 'completed' : ''}`}>
                  {idx < currentStep ? '✓' : idx + 1}
                </div>
                <div className={`dot-label ${idx === currentStep ? 'active' : ''}`}>
                  {label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </header>

      <main className="test-content">
        <div className="step-card">
          {error && <div className="error-msg">{error}</div>}

          {currentStep === 0 && (
            <div>
              <h1 className="step-title">ДОБРО ПОЖАЛОВАТЬ!</h1>
              <p className="step-subtitle">
                Перед началом теста "{test.title}" пожалуйста, представьтесь.
              </p>
              <div className="input-group">
                <label className="input-label">Ваше имя и фамилия</label>
                <input className="text-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Например: Иван Иванов" autoFocus />
              </div>
              <div className="input-group">
                <label className="input-label">Email</label>
                <input className="text-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
              </div>
            </div>
          )}

          {currentStep > 0 && currentStep <= sectionData.length && currentSection && (
            <div>
              <h1 className="step-title">РАЗДЕЛ: {currentSection.name.toUpperCase()}</h1>
              
              {currentSection.parts ? (
                currentSection.parts.map((part) => {
                  const key = `${currentSection.name}-${part.partNumber}`;
                  let content = CONTENT_DATA[key];
                  if (currentSection.name === 'Listening') content = LISTENING_CONTENT[part.partNumber];

                  return (
                    <div key={part.partNumber} style={{ marginBottom: '48px' }}>
                      
                      {content && (
                        <div style={{ marginBottom: '32px' }}>
                          <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#333', marginBottom: '16px' }}>
                            {content.instruction}
                          </div>
                          
                          {content.title && (
                            <div style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '12px' }}>
                              {content.title}
                            </div>
                          )}
                          
                          {content.text && currentSection.name !== 'Listening' && (
                            <div style={{ 
                              background: '#f9fafb', 
                              border: '1px solid #e5e7eb', 
                              padding: '24px', 
                              borderRadius: '8px', 
                              fontSize: '16px', 
                              lineHeight: '2.5', 
                              color: '#333',
                              whiteSpace: 'pre-line'
                            }}>
                              {content.inlineInputs 
                                ? renderTextWithGaps(content.text, part.questions)
                                : content.text.split('**').map((chunk, i) => i % 2 === 1 ? <b key={i}>{chunk}</b> : chunk)
                              }
                            </div>
                          )}

                          {currentSection.name === 'Listening' && (
                            <div style={{ background: '#fff8f6', border: '1px solid #fae3d9', padding: '20px', borderRadius: '8px', marginBottom: '24px' }}>
                              <h3 style={{ margin: '0 0 12px 0', fontSize: '15px', color: '#e26748', textTransform: 'uppercase', letterSpacing: '1px' }}>🎧 PART {part.partNumber}</h3>
                              <audio controls style={{ width: '100%', height: '40px', outline: 'none' }}>
                                <source src={`/audio/Part ${part.partNumber}.mp3`} type="audio/mpeg" />
                                Ваш браузер не поддерживает аудио.
                              </audio>
                            </div>
                          )}
                        </div>
                      )}

                      {!content?.inlineInputs && part.questions.map((q, qIdx) => {
                        let displayNum = 0;
                        
                        if (currentSection.name === 'Listening') {
                          displayNum = content?.numbers?.[qIdx] || (qIdx + 1); 
                        } else if (currentSection.name === 'Reading') {
                          displayNum = qIdx + 1;
                        } else {
                          displayNum = q.globalIndex + 1;
                        }
                        
                        return renderQuestion(q, displayNum, currentSection.name === 'Reading');
                      })}
                    </div>
                  );
                })
              ) : (
                currentSection.questions.map((q, qIdx) => renderQuestion(q, q.globalIndex + 1, false))
              )}
            </div>
          )}
        </div>

        <div className="btn-nav">
          {currentStep > 0 ? (
            <button className="btn btn-secondary" onClick={handleBack} disabled={submitting}>← НАЗАД</button>
          ) : (
            <div /> 
          )}
          <button className="btn btn-primary" onClick={handleNext} disabled={submitting}>
            {submitting 
              ? 'ОТПРАВКА...' 
              : (currentStep > 0 && currentStep === sectionData.length) 
                ? 'ЗАВЕРШИТЬ ТЕСТ' 
                : 'ДАЛЕЕ →'}
          </button>
        </div>
      </main>
    </div>
  );
}