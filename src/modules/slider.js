export function updateSliderArrows() {
  const slider = document.querySelector('.favorites__slider');
  if (!slider) return;

  const prev = slider.querySelector('.favorites__nav--prev');
  const next = slider.querySelector('.favorites__nav--next');
  const list = slider.querySelector('.favorites__list');
  const cards = list.querySelectorAll('.card-teacher');

  if (cards.length === 0) {
    if (prev) prev.style.display = 'none';
    if (next) next.style.display = 'none';
    return;
  }

  const getVisibleCount = () => {
    const containerWidth = slider.clientWidth;
    const firstCard = cards[0];
    if (!firstCard) return 1;
    const cardWidth = firstCard.getBoundingClientRect().width;
    const gap = 24;
    if (cardWidth === 0) return 1;
    return Math.floor((containerWidth + gap) / (cardWidth + gap));
  };

  const visibleCards = getVisibleCount();
  const shouldShow = cards.length > visibleCards;

  if (prev) prev.style.display = shouldShow ? 'block' : 'none';
  if (next) next.style.display = shouldShow ? 'block' : 'none';
}

export function setupSlider() {
  const slider = document.querySelector('.favorites__slider');
  if (!slider) return;

  const list = slider.querySelector('.favorites__list');
  const prev = slider.querySelector('.favorites__nav--prev');
  const next = slider.querySelector('.favorites__nav--next');
  const cards = list.querySelectorAll('.card-teacher');

  if (cards.length === 0) return;

  const getCardWidth = () => (cards[0] && cards[0].getBoundingClientRect().width) || 0;

  const getVisibleCount = () => {
    const containerWidth = slider.clientWidth;
    const cardWidth = getCardWidth();
    const gap = 24;
    if (cardWidth === 0) return 1;
    return Math.floor((containerWidth + gap) / (cardWidth + gap));
  };

  const needsSliding = () => cards.length > getVisibleCount();

  const updateArrows = () => {
    const shouldShow = needsSliding();
    if (prev) prev.style.display = shouldShow ? 'block' : 'none';
    if (next) next.style.display = shouldShow ? 'block' : 'none';
  };

  let currentIndex = 0;
  const gap = 24;

  const slideTo = (index) => {
    currentIndex = index;
    const delta = index * (getCardWidth() + gap);
    list.style.transform = `translateX(${-delta}px)`;
  };

  const restoreTransition = () => {
    list.style.transition = 'transform 0.3s ease';
  };

  const restoreTransitionAfter = (fn) => {
    setTimeout(() => {
      fn();
      setTimeout(restoreTransition, 50);
    }, 300);
  };

  const resetToStart = () => {
    currentIndex = 0;
    list.style.transition = 'none';
    slideTo(currentIndex);
  };

  const nextSlide = () => {
    slideTo(currentIndex + 1);
    if (currentIndex >= cards.length) {
      restoreTransitionAfter(resetToStart);
    }
  };

  const prevSlide = () => {
    slideTo(currentIndex - 1);
    if (currentIndex < 0) {
      currentIndex = cards.length - 1;
      list.style.transition = 'none';
      slideTo(currentIndex);
      setTimeout(restoreTransition, 50);
    }
  };

  const onResize = () => {
    updateArrows();
    slideTo(currentIndex);
  };

  updateArrows();
  slideTo(0);

  prev.addEventListener('click', prevSlide);
  next.addEventListener('click', nextSlide);
  window.addEventListener('resize', onResize);
}
