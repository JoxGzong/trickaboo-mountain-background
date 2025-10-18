import React, { useState, useEffect } from 'react';

// 页面类型
type PageType = 'intro1' | 'intro2' | 'hero';

// 第一个引导页面组件
const IntroPage1: React.FC<{ onNext: () => void }> = ({ onNext }) => {
  const [currentLine, setCurrentLine] = useState(0);
  
  const lines = [
    "The first web3 website for shredders",
    "putting your snowboard on-chain",
    "built by Jojo guo"
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentLine(prev => {
        if (prev < lines.length - 1) {
          return prev + 1;
        } else {
          // 所有文字显示完后，3秒后自动跳转
          setTimeout(() => onNext(), 3000);
          return prev;
        }
      });
    }, 800); // 每800ms显示一行

    return () => clearInterval(timer);
  }, [onNext]);

  return (
    <div style={{ 
      width: '100vw', 
      height: '100vh', 
      position: 'relative'
    }}>
      <WaveBackground color="#FFFFFF" />
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        color: 'white',
        fontFamily: 'Arial, sans-serif',
        zIndex: 10
      }}>
        <div style={{ textAlign: 'center', fontSize: '2rem', lineHeight: '1.5' }}>
          {lines.map((line, index) => (
            <div 
              key={index}
              style={{
                opacity: index <= currentLine ? 1 : 0,
                transform: index <= currentLine ? 'translateY(0)' : 'translateY(20px)',
                transition: 'all 0.5s ease',
                marginBottom: '1rem'
              }}
            >
              {line}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// 第二个引导页面组件
const IntroPage2: React.FC<{ onNext: () => void }> = ({ onNext }) => {
  return (
    <div style={{ 
      width: '100vw', 
      height: '100vh', 
      position: 'relative'
    }}>
      <WaveBackground color="#FFFFFF" />
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        color: 'white',
        fontFamily: 'Arial, sans-serif',
        zIndex: 10
      }}>
        <button
          onClick={onNext}
          style={{
            backgroundColor: 'transparent',
            border: '2px solid white',
            color: 'white',
            padding: '15px 40px',
            fontSize: '1.5rem',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            borderRadius: '5px'
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.backgroundColor = 'white';
            e.currentTarget.style.color = '#000BDF';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
            e.currentTarget.style.color = 'white';
          }}
        >
          Dive in Trickaboo
        </button>
      </div>
    </div>
  );
};

// Hero 页面组件 (现有的动态背景)
import WaveBackground from './WaveBackground';

const HeroPage: React.FC = () => {
  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#000BDF' }}>
      <WaveBackground color="#FFFFFF" />
    </div>
  );
};

// 主应用组件
const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<PageType>('intro1');

  const handleNext = () => {
    if (currentPage === 'intro1') {
      setCurrentPage('intro2');
    } else if (currentPage === 'intro2') {
      setCurrentPage('hero');
    }
  };

  return (
    <>
      {currentPage === 'intro1' && <IntroPage1 onNext={handleNext} />}
      {currentPage === 'intro2' && <IntroPage2 onNext={handleNext} />}
      {currentPage === 'hero' && <HeroPage />}
    </>
  );
};

export default App;
