const { createHash } = require('node:crypto');
const { strToU8 } = require('fflate');

// The live version also fingerprints the hostname baked into the script.
module.exports = function toyFiles(html, js) {
  const hash = createHash('sha256').update(js).digest('hex').slice(0, 16);
  const name = `game.${hash}.js`;
  return {
    'index.html': strToU8(html.replace('src="game.js"', `src="${name}"`)),
    [name]: strToU8(js),
  };
};
