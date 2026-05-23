import { useState, useRef, useEffect } from "react";
import ImageUploadModal from "./ImageUploadModal";

// Стандартный набор мемов (рабочие ссылки)
const DEFAULT_MEMES = [
  {
    id: 1,
    url: "https://i.pinimg.com/736x/37/ab/91/37ab91ab71fd53a44198655785076187.jpg",
    type: "url",
  },
  {
    id: 2,
    url: "https://i.pinimg.com/736x/e0/57/9e/e0579ee6a30ea2c494e7a3b4b2419f7c.jpg",
    type: "url",
  },
  {
    id: 3,
    url: "https://i.pinimg.com/736x/7e/dc/ed/7edcedd4feb0c1df51a411db7e166c86.jpg",
    type: "url",
  },
  {
    id: 4,
    url: "https://i.pinimg.com/736x/84/38/56/843856b3a5a465eb047c46e9fae03211.jpg",
    type: "url",
  },
  {
    id: 5,
    url: "https://i.pinimg.com/736x/eb/e1/a8/ebe1a82784ef5de7f2c46774ff09fb99.jpg",
    type: "url",
  },
  {
    id: 6,
    url: "https://i.pinimg.com/1200x/90/ac/ed/90acedc332331431f2af4c393658b033.jpg",
    type: "url",
  },
  {
    id: 7,
    url: "https://i.pinimg.com/736x/cc/ac/69/ccac691fe65e890e5bf3202efe5720c7.jpg",
    type: "url",
  },
  {
    id: 8,
    url: "https://i.pinimg.com/736x/0a/cb/a5/0acba50c5632c3ba474ce42d0cad58b0.jpg",
    type: "url",
  },
];

export default function SectionThree() {
  const [memes, setMemes] = useState(() => {
    const saved = localStorage.getItem("werkky_memes");
    if (saved && JSON.parse(saved).length > 0) {
      return JSON.parse(saved);
    }
    // Если нет сохранённых мемов, загружаем стандартные
    return DEFAULT_MEMES;
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const scrollRef = useRef(null);

  // Горизонтальный скролл колёсиком
  useEffect(() => {
    const scrollContainer = scrollRef.current;
    if (!scrollContainer) return;

    const handleWheel = (e) => {
      if (e.deltaY !== 0) {
        e.preventDefault();
        scrollContainer.scrollLeft += e.deltaY;
      }
    };

    scrollContainer.addEventListener("wheel", handleWheel, { passive: false });
    return () => scrollContainer.removeEventListener("wheel", handleWheel);
  }, []);

  const addImage = (imageData) => {
    const newMeme = {
      id: Date.now(),
      url: imageData.url,
      type: imageData.type,
    };
    setMemes([...memes, newMeme]);
  };

  const removeImage = (id) => {
    setMemes(memes.filter((meme) => meme.id !== id));
  };

  // Сохраняем в localStorage
  useEffect(() => {
    localStorage.setItem("werkky_memes", JSON.stringify(memes));
  }, [memes]);

  return (
    <div className="section-three">
      <div className="memes-block">
        <h2 className="memes-title">Мемчики</h2>
        <div className="memes-panel">
          <div className="memes-scroll" ref={scrollRef}>
            <div className="memes-grid">
              {memes.map((meme) => (
                <div key={meme.id} className="meme-card">
                  <img
                    src={meme.url}
                    alt="meme"
                    className="meme-image"
                    onError={(e) => {
                      e.target.src = "https://via.placeholder.com/200x200?text=Image+not+found";
                    }}
                  />
                  <button className="meme-remove" onClick={() => removeImage(meme.id)}>
                    ×
                  </button>
                </div>
              ))}
              <button className="meme-add-btn" onClick={() => setIsModalOpen(true)}>
                +
              </button>
            </div>
          </div>
        </div>
      </div>

      <footer className="footer">
        <div className="footer-content">
          <div className="footer-text">
            <div className="footer-logo">WERKKY</div>
            <div className="footer-copyright">© 2026 WERKKY.</div>
            <p className="footer-text-line">
              Нахуй политику. Нахуй правила. Тут вообще ничего нет, кроме графика. Не ссы, работай.
            </p>
            <p className="footer-text-line">
              Данные не хранятся. Претензии не принимаются. Всё, что ты видишь — живёт в твоём браузере и умирает вместе
              с ним.
            </p>
            <p className="footer-text-line">
              Если график поехал — это не к нам. Мы просто показали сетку. Ты сам нажал.
            </p>
            <p className="footer-text-line">Поддержка? Зачем. Всё работает. А если нет — чини сам.</p>
            <a href="https://clck.ru/3TkCzz" target="_blank" rel="noopener noreferrer" className="footer-link">
              Официальный сайт разработчика
            </a>
            <p className="footer-text-line footer-question">Почему я должен писать сайт Насте? ¯\_(ツ)_/¯</p>
          </div>
          <div className="footer-image">
            <img
              src="https://i.pinimg.com/736x/0a/9d/5b/0a9d5b2f8d33e6f70100dd784d7ae3e2.jpg"
              alt="work"
              className="footer-gif"
            />
          </div>
        </div>
      </footer>

      <ImageUploadModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onAdd={addImage} />
    </div>
  );
}
