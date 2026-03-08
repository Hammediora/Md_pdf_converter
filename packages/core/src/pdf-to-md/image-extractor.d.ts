/**
 * DocFlip Core — Image Extractor
 * Extracts embedded images from PDF and saves to assets directory
 */
interface ExtractedImage {
    filename: string;
    path: string;
    pageNumber: number;
}
/**
 * Extract embedded images from a PDF and save them to the specified directory.
 * Returns the list of extracted image paths for linking in Markdown.
 */
export declare function extractImages(pdfPath: string, assetsDir: string): Promise<{
    images: ExtractedImage[];
    warnings: string[];
}>;
export {};
//# sourceMappingURL=image-extractor.d.ts.map