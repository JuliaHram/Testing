import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import './Home.css';
import logoImg from '../assets/Logo.png'; 

const FCE_TEST_ID = '65f1a2b3c4d5e6f7a8b9c0d1'; 

export default function Home() {
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="home-wrapper">
      <header className={`home-header ${scrolled ? 'scrolled' : ''}`}>
        <div className="header-footer-container">
          <Link to="/" className="home-logo">
            <img src={logoImg} alt="Wake Up English" style={{ height: '120px', width: 'auto', objectFit: 'contain' }} />
          </Link>
        </div>
      </header>

      <main className="home-content-scroll">
        <div className="container">
          <div className="hero-section">
            <h1 className="hero-title">ПРОВЕРЬТЕ СВОЙ УРОВЕНЬ АНГЛИЙСКОГО</h1>
            <p className="hero-subtitle">
              Пройдите входное тестирование 
              и определите свой текущий уровень. Это займет не более 15 минут.
            </p>
          </div>

          <div className="tests-grid">
            <div className="test-card active">
              <div className="badge badge-active">ДОСТУПНО</div>
              <h2 className="card-title">FCE</h2>
              <p className="card-subtitle">First Certificate in English</p>
              <p className="card-desc">
                Тест на уровень Upper-Intermediate (B2). 
              </p>
              <Link to={`/test/${FCE_TEST_ID}`} className="btn-start">
                НАЧАТЬ ТЕСТ FCE
              </Link>
            </div>

            <div className="test-card">
              <div className="badge badge-soon">СКОРО</div>
              <h2 className="card-title">CAE</h2>
              <p className="card-subtitle">Certificate in Advanced English</p>
              <p className="card-desc">
                Тест на уровень Advanced (C1). 
              </p>
              <button disabled className="btn-disabled">В РАЗРАБОТКЕ</button>
            </div>

            <div className="test-card">
              <div className="badge badge-soon">СКОРО</div>
              <h2 className="card-title">CPE</h2>
              <p className="card-subtitle">Certificate of Proficiency in English</p>
              <p className="card-desc">
                Тест на уровень Proficiency (C2). 
              </p>
              <button disabled className="btn-disabled">В РАЗРАБОТКЕ</button>
            </div>
          </div>
        </div>
      </main>

      <footer className="home-footer">
        <div className="header-footer-container footer-content">
          <p>© {new Date().getFullYear()} WakeUpEnglish. Все права защищены.</p>
          <Link to="/teacher/login" className="admin-link">ВХОД ДЛЯ ПРЕПОДАВАТЕЛЯ</Link>
        </div>
      </footer>
    </div>
  );
}