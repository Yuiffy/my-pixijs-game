// Input sequences use the same page and clock. The packer likewise appends
// to an ordered manifest and releases the memory for one atlas at a time.
module.exports = (iterable, action) => Array.from(iterable).reduce((chain, item, index) => chain.then(() => action(item, index)), Promise.resolve());
