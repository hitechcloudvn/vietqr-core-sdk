use flate2::Compression;
use flate2::write::ZlibEncoder;
use std::io::Write;

pub fn encode_branded_qr_png(
    pixels: &[u8],
    width: u32,
    height: u32,
    brand_rgb: (u8, u8, u8),
) -> Vec<u8> {
    let mut out = Vec::with_capacity(4096);

    out.extend_from_slice(&[137, 80, 78, 71, 13, 10, 26, 10]);

    let mut ihdr = Vec::with_capacity(13);
    ihdr.extend_from_slice(&width.to_be_bytes());
    ihdr.extend_from_slice(&height.to_be_bytes());
    ihdr.push(8);
    ihdr.push(3);
    ihdr.push(0);
    ihdr.push(0);
    ihdr.push(0);
    write_png_chunk(&mut out, b"IHDR", &ihdr);

    let mut plte = Vec::with_capacity(16 * 3);
    plte.extend_from_slice(&[255, 255, 255]);
    plte.extend_from_slice(&[0, 0, 0]);
    for step in 1..=6u8 {
        let g = ((step as u16 * 255) / 7) as u8;
        plte.extend_from_slice(&[g, g, g]);
    }
    let (br, bg, bb) = brand_rgb;
    for step in 0..8u16 {
        let alpha = 8 - step;
        let r = ((br as u16 * alpha + 255 * step) / 8) as u8;
        let g = ((bg as u16 * alpha + 255 * step) / 8) as u8;
        let b = ((bb as u16 * alpha + 255 * step) / 8) as u8;
        plte.extend_from_slice(&[r, g, b]);
    }
    write_png_chunk(&mut out, b"PLTE", &plte);

    let raw_data = build_up_filtered_palette_scanlines(pixels, width as usize, height as usize);
    let compressed = deflate_compress(&raw_data);
    write_png_chunk(&mut out, b"IDAT", &compressed);

    write_png_chunk(&mut out, b"IEND", &[]);
    out
}

pub fn encode_rgb_png(rgb_pixels: &[u8], width: u32, height: u32) -> Vec<u8> {
    let mut out = Vec::with_capacity(width as usize * height as usize + 1024);

    out.extend_from_slice(&[137, 80, 78, 71, 13, 10, 26, 10]);

    let mut ihdr = Vec::with_capacity(13);
    ihdr.extend_from_slice(&width.to_be_bytes());
    ihdr.extend_from_slice(&height.to_be_bytes());
    ihdr.push(8);
    ihdr.push(2);
    ihdr.push(0);
    ihdr.push(0);
    ihdr.push(0);
    write_png_chunk(&mut out, b"IHDR", &ihdr);

    let raw_data = build_up_filtered_rgb_scanlines(rgb_pixels, width as usize, height as usize);
    let compressed = deflate_compress(&raw_data);
    write_png_chunk(&mut out, b"IDAT", &compressed);

    write_png_chunk(&mut out, b"IEND", &[]);
    out
}

#[inline]
fn build_up_filtered_palette_scanlines(pixels: &[u8], width: usize, height: usize) -> Vec<u8> {
    let mut out = Vec::with_capacity(height * (width + 1));
    let mut prev_row_start = 0;

    for y in 0..height {
        out.push(2);
        let row_start = y * width;
        if y == 0 {
            out.extend_from_slice(&pixels[row_start..row_start + width]);
        } else {
            let curr = &pixels[row_start..row_start + width];
            let prev = &pixels[prev_row_start..prev_row_start + width];
            for x in 0..width {
                out.push(curr[x].wrapping_sub(prev[x]));
            }
        }
        prev_row_start = row_start;
    }
    out
}

#[inline]
fn build_up_filtered_rgb_scanlines(rgb_pixels: &[u8], width: usize, height: usize) -> Vec<u8> {
    let row_stride = width * 3;
    let mut out = Vec::with_capacity(height * (row_stride + 1));
    let mut prev_row_start = 0;

    for y in 0..height {
        out.push(2);
        let row_start = y * row_stride;
        if y == 0 {
            out.extend_from_slice(&rgb_pixels[row_start..row_start + row_stride]);
        } else {
            let curr = &rgb_pixels[row_start..row_start + row_stride];
            let prev = &rgb_pixels[prev_row_start..prev_row_start + row_stride];
            for x in 0..row_stride {
                out.push(curr[x].wrapping_sub(prev[x]));
            }
        }
        prev_row_start = row_start;
    }
    out
}

#[inline]
fn deflate_compress(data: &[u8]) -> Vec<u8> {
    let mut encoder = ZlibEncoder::new(Vec::with_capacity(data.len() / 3), Compression::best());
    encoder.write_all(data).unwrap();
    encoder.finish().unwrap()
}

#[inline]
fn write_png_chunk(out: &mut Vec<u8>, chunk_type: &[u8; 4], data: &[u8]) {
    let len = data.len() as u32;
    out.extend_from_slice(&len.to_be_bytes());
    out.extend_from_slice(chunk_type);
    out.extend_from_slice(data);
    let mut crc = crc32_init();
    crc = crc32_update(crc, chunk_type);
    crc = crc32_update(crc, data);
    let crc_val = crc32_finalize(crc);
    out.extend_from_slice(&crc_val.to_be_bytes());
}

const CRC32_TABLE: [u32; 256] = {
    let mut table = [0u32; 256];
    let mut i = 0;
    while i < 256 {
        let mut c = i as u32;
        let mut j = 0;
        while j < 8 {
            if (c & 1) != 0 {
                c = 0xEDB88320 ^ (c >> 1);
            } else {
                c >>= 1;
            }
            j += 1;
        }
        table[i] = c;
        i += 1;
    }
    table
};

#[inline(always)]
fn crc32_init() -> u32 {
    0xFFFFFFFF
}

#[inline]
fn crc32_update(mut crc: u32, data: &[u8]) -> u32 {
    for &b in data {
        let idx = ((crc ^ (b as u32)) & 0xFF) as usize;
        crc = CRC32_TABLE[idx] ^ (crc >> 8);
    }
    crc
}

#[inline(always)]
fn crc32_finalize(crc: u32) -> u32 {
    crc ^ 0xFFFFFFFF
}
