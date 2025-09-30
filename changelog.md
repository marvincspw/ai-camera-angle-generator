# Changelog

All notable changes to this project will be documented in this file.

## [1.3.0] - 2024-08-02

### Added
- **Image Quality Selection:** Users can now choose between 'Standard' and 'High' quality for generated images. The 'High' setting sends a modified prompt to the Gemini API to request higher detail and resolution, which may result in longer generation times.

## [1.2.0] - 2024-08-01

### Added
- **Download Generated Images:** Users can now download each generated image. A download button appears when hovering over an image card, allowing for easy saving of the results.

## [1.1.0] - 2024-07-31

### Added
- **More Camera Angles:** Expanded the creative possibilities by adding two new camera angles:
  - **Dutch Angle:** For a more dynamic and dramatic feel.
  - **Over-the-Shoulder Shot:** Useful for creating a sense of perspective in conversational scenes.

### Changed
- **Layout:** Updated the results grid to better accommodate the new camera angles, providing a more balanced layout on medium and large screens.

## [1.0.3] - 2024-07-30

### Fixed
- Improved error handling for the Gemini API. The app now displays a single, clear error message on the first API failure instead of showing multiple alerts.
- Added a distinct error state to the `GeneratedImageCard` component, which now displays an error icon and message if an image fails to generate.
- Removed the strict API key check at startup in `services/geminiService.ts`. The application will now load correctly even if the API key is missing, with errors handled gracefully during the generation process.
- Added a new `ErrorIcon` to `components/icons.tsx` for better visual feedback on errors.

## [1.0.2] - 2024-07-29

### Fixed
- Corrected TypeScript errors for drag-and-drop event handlers in `App.tsx` by changing the event type to match the `<label>` element they are attached to.

## [1.0.1] - 2024-07-28

### Fixed
- Resolved application loading failures by adding explicit `.tsx` and `.ts` file extensions to all local import statements in `index.tsx` and `App.tsx`, ensuring correct module resolution.
- Fixed a stale closure bug within the `ImageUploader` component to ensure drag-and-drop functionality works reliably.

## [1.0.0] - 2024-07-27

### Added
- Initial release of the AI Camera Angle Generator.
- Features include image upload via click or drag-and-drop.
- Generation of four different camera angles (Long Shot, Medium Shot, Close-Up, Side Shot) from a single reference image using the Gemini API.
- Loading states and previews for generated images.