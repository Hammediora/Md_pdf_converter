/**
 * DocFlip CLI — doctor Command
 * Check system dependencies and report capabilities
 */

import { Command } from 'commander';
import { detectCapabilities } from '@docflip/core';

export function createDoctorCommand(): Command {
    return new Command('doctor')
        .description('Check system dependencies and available features')
        .action(async () => {
            console.log('\nChecking system capabilities...\n');

            const caps = await detectCapabilities();
            console.log(caps.summary);

            console.log('\n─'.repeat(20));
            console.log('');

            if (caps.playwright.available && caps.pandoc.available && caps.tesseract.available) {
                console.log('✓ All capabilities available. DocFlip is fully operational.');
            } else if (caps.playwright.available) {
                console.log('✓ Core conversion available. Some optional features may be missing.');
            } else {
                console.log('✗ Critical dependencies missing. Please install required packages.');
                process.exit(1);
            }

            console.log('');
        });
}
