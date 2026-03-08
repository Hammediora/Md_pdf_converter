/**
 * DocFlip Core — Image Extractor
 * Extracts embedded images from PDF and saves to assets directory
 */

import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';

interface ExtractedImage {
    filename: string;
    path: string;
    pageNumber: number;
}

/**
 * Extract embedded images from a PDF and save them to the specified directory.
 * Returns the list of extracted image paths for linking in Markdown.
 */
export async function extractImages(
    pdfPath: string,
    assetsDir: string
): Promise<{ images: ExtractedImage[]; warnings: string[] }> {
    const warnings: string[] = [];
    const images: ExtractedImage[] = [];

    try {
        const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.mjs');

        const data = await readFile(resolve(pdfPath));
        const uint8Array = new Uint8Array(data);

        const loadingTask = pdfjsLib.getDocument({ data: uint8Array });
        const pdf = await loadingTask.promise;

        // Ensure assets directory exists
        const outputDir = resolve(assetsDir);
        await mkdir(outputDir, { recursive: true });

        let imageCount = 0;

        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
            const page = await pdf.getPage(pageNum);
            const operatorList = await page.getOperatorList();

            for (let i = 0; i < operatorList.fnArray.length; i++) {
                // OPS.paintImageXObject = 85, paintJpegXObject = 82
                const fn = operatorList.fnArray[i];
                if (fn === 85 || fn === 82) {
                    try {
                        const imgName = operatorList.argsArray[i][0];
                        // @ts-ignore - objs.get is available but not well-typed
                        const imgData = await page.objs.get(imgName);

                        if (imgData && imgData.data) {
                            imageCount++;
                            const filename = `image-p${pageNum}-${imageCount}.png`;
                            const filepath = join(outputDir, filename);

                            // Convert raw image data to PNG-like format
                            // pdfjs gives us raw RGBA data — we'll save as raw for now
                            // In a full implementation, we'd use sharp or canvas to encode properly
                            await writeFile(filepath, Buffer.from(imgData.data));

                            images.push({
                                filename,
                                path: filepath,
                                pageNumber: pageNum,
                            });
                        }
                    } catch {
                        // Some images may not be extractable
                        warnings.push(`Could not extract image on page ${pageNum}`);
                    }
                }
            }
        }

        if (images.length === 0) {
            warnings.push('No extractable images found in PDF.');
        }

        return { images, warnings };
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        warnings.push(`Image extraction failed: ${message}`);
        return { images: [], warnings };
    }
}
