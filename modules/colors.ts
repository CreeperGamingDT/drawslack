// Uses DOM (how css handles colors) to compare colors (changes all colors to rgb format)
function areColorsEqualDom(color1: string, color2: string) {
  const temp = document.createElement('div');
  document.body.appendChild(temp);

  temp.style.color = color1;
  const computed1 = getComputedStyle(temp).color;

  temp.style.color = color2;
  const computed2 = getComputedStyle(temp).color;

  temp.remove();
  return computed1 === computed2;
}

export const checkColor = areColorsEqualDom;