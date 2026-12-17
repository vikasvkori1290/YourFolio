import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
const directory = new URL('../data/models/Xenova/all-MiniLM-L6-v2/', import.meta.url);
const files = {
  'config.json': '7135149F7CFFA1A573466C6E4D8423ED73B62FD2332C575BF738A0D033F70DF7',
  'tokenizer_config.json': '9261E7D79B44C8195C1CADA2B453E55B00AEB81E907A6664974B4D7776172AB3',
  'tokenizer.json': 'DA0E79933B9ED51798A3AE27893D3C5FA4A201126CEF75586296DF9B4D2C62A0',
  'onnx/model_quantized.onnx': 'AFDB6F1A0E45B715D0BB9B11772F032C399BABD23BFC31FED1C170AFC848BDB1',
};
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex').toUpperCase();
await mkdir(new URL('onnx/', directory), { recursive: true });
for (const [file, digest] of Object.entries(files)) {
  const destination = new URL(file, directory);
  const cached = await readFile(destination).catch(() => null);
  if (cached && hash(cached) === digest) continue;
  const response = await fetch(
    'https://huggingface.co/Xenova/all-MiniLM-L6-v2/resolve/main/' + file,
  );
  if (!response.ok) throw Error('Failed to download ' + file);
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (hash(bytes) !== digest) throw Error('Unexpected model checksum for ' + file);
  await writeFile(destination, bytes);
}
console.log('Local MiniLM model verified.');
