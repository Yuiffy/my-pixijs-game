module.exports = async function walk(page, step, up) {
  const move = async (k, t) => {
    await page.keyboard.down(k);
    await step(t);
    await page.keyboard.up(k);
  };
  if (up) {
    await move('w', 735);
    await move('d', 3200);
    await move('s', 880);
    await move('d', 3900);
  } else {
    await move('a', 3900);
    await move('w', 880);
    await move('a', 3200);
  }
};
