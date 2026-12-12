// RAF stores the big-endian offset and length of the camera JPEG at bytes 84–91.
// Only read the directory and signatures into JS, even for large raw files.
const rafMagic = 'FUJIFILMCCD-RAW ';
const directoryEnd = 92;

export async function readImageSource(file: File) {
    const header = new Uint8Array(await file.slice(0, directoryEnd).arrayBuffer());
    const ascii = (start: number, end: number) => String.fromCharCode(...header.subarray(start, end));
    if (ascii(0, 16) === rafMagic || /\.raf$/i.test(file.name)) {
        const invalid = new Error('No readable camera JPEG in this RAF. Try a JPEG from the camera.');
        if (header.length < directoryEnd || ascii(0, 16) !== rafMagic) throw invalid;
        const directory = new DataView(header.buffer);
        const start = directory.getUint32(84);
        const length = directory.getUint32(88);
        if (start < directoryEnd || length < 4 || start + length > file.size) throw invalid;

        const blob = file.slice(start, start + length, 'image/jpeg');
        const signature = new DataView(await blob.slice(0, 2).arrayBuffer());
        if (signature.getUint16(0) !== 0xffd8) throw invalid;
        return { blob, isRaf: true };
    }

    // Dragged files can have a blank MIME type. Never pass an arbitrary URL or SVG to the viewer.
    let type: string;
    if (header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff) type = 'image/jpeg';
    else if (ascii(0, 8) === '\x89PNG\r\n\x1a\n') type = 'image/png';
    else if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') type = 'image/webp';
    else throw new Error('Unsupported or damaged image. Choose a JPEG, PNG, WebP or Fujifilm RAF.');
    return { blob: file.slice(0, file.size, type), isRaf: false };
}
