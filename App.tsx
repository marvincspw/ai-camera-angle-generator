
import React, { useState, useCallback, useEffect } from 'react';
import { generateImageAngle } from './services/geminiService.ts';
import { CAMERA_ANGLES } from './constants.ts';
import { UploadIcon, PhotoIcon, SparklesIcon, ErrorIcon, DownloadIcon, UpdateIcon, ZoomIcon, ChangelogIcon } from './components/icons.tsx';
import Changelog from './components/Changelog.tsx';

// Helper function to slugify text for filenames
const slugify = (text: string) => text.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '');

// Helper function to convert a file to a Base64 string
const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = (error) => reject(error);
    });
};

// Helper function to introduce a delay
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));


// ImageUploader Component
interface ImageUploaderProps {
    onImageUpload: (file: File, base64: string) => void;
    imagePreview: string | null;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload, imagePreview }) => {
    const [isDragging, setIsDragging] = useState(false);

    const handleFileChange = useCallback(async (files: FileList | null) => {
        if (files && files[0]) {
            const file = files[0];
            if (file.type.startsWith('image/')) {
                const base64 = await fileToBase64(file);
                onImageUpload(file, base64);
            }
        }
    }, [onImageUpload]);

    const handleDrop = useCallback((event: React.DragEvent<HTMLLabelElement>) => {
        event.preventDefault();
        event.stopPropagation();
        setIsDragging(false);
        handleFileChange(event.dataTransfer.files);
    }, [handleFileChange]);

    const handleDragOver = useCallback((event: React.DragEvent<HTMLLabelElement>) => {
        event.preventDefault();
        event.stopPropagation();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((event: React.DragEvent<HTMLLabelElement>) => {
        event.preventDefault();
        event.stopPropagation();
        setIsDragging(false);
    }, []);

    return (
        <div className="w-full max-w-xl mx-auto">
            <label
                htmlFor="file-upload"
                className={`relative flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer transition-all duration-300
                    ${isDragging ? 'border-indigo-400 bg-gray-700 scale-105' : 'border-gray-600 bg-gray-800 hover:bg-gray-700'}`}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
            >
                {imagePreview ? (
                    <>
                        <img src={imagePreview} alt="Preview" className="object-cover w-full h-full rounded-lg" />
                         {isDragging && (
                             <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center rounded-lg backdrop-blur-sm">
                                <UploadIcon />
                                <p className="mt-2 text-lg font-semibold text-white">Drop to replace image</p>
                            </div>
                        )}
                    </>
                ) : isDragging ? (
                    <div className="flex flex-col items-center justify-center text-center">
                        <UploadIcon />
                        <p className="mt-2 text-lg font-semibold text-indigo-300">Drop your image here!</p>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center">
                        <UploadIcon />
                        <p className="mb-2 text-sm text-gray-400"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                        <p className="text-xs text-gray-500">PNG, JPG, or WEBP</p>
                    </div>
                )}
                <input
                    id="file-upload"
                    type="file"
                    className="hidden"
                    accept="image/png, image/jpeg, image/webp"
                    onChange={(e) => handleFileChange(e.target.files)}
                />
            </label>
        </div>
    );
};


// GeneratedImageCard Component
interface GeneratedImageCardProps {
    title: string;
    imageUrl: string | null;
    isLoading: boolean;
    onImageClick: (url: string, title: string) => void;
}

const LoadingSpinner: React.FC = () => (
    <div className="absolute inset-0 flex items-center justify-center bg-gray-800 bg-opacity-70 rounded-lg">
        <svg className="animate-spin h-8 w-8 text-indigo-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
    </div>
);

const GeneratedImageCard: React.FC<GeneratedImageCardProps> = ({ title, imageUrl, isLoading, onImageClick }) => {
    const isError = imageUrl === 'error';
    const canInteract = imageUrl && !isError;
    const fileName = `${slugify(title)}.png`;

    return (
        <div
            className={`relative aspect-square bg-gray-800 rounded-lg shadow-lg overflow-hidden flex flex-col group ${canInteract ? 'cursor-zoom-in' : ''}`}
            onClick={() => canInteract && onImageClick(imageUrl, title)}
            role={canInteract ? 'button' : undefined}
            tabIndex={canInteract ? 0 : -1}
            aria-label={canInteract ? `Zoom into ${title}` : undefined}
            onKeyDown={(e) => {
                if (canInteract && (e.key === 'Enter' || e.key === ' ')) {
                    onImageClick(imageUrl, title);
                }
            }}
        >
            <div className="absolute top-0 left-0 w-full p-2 bg-gradient-to-b from-black/60 to-transparent z-10">
                <h3 className="text-sm font-bold text-white truncate">{title}</h3>
            </div>
            {isError ? (
                 <div className="w-full h-full flex items-center justify-center bg-gray-900/50 border-2 border-dashed border-red-700/50 flex-col p-4 text-center">
                    <ErrorIcon />
                    <p className="text-sm font-semibold text-red-400 mt-2">Generation Failed</p>
                    <p className="text-xs text-gray-500 mt-1">Check error details above.</p>
                </div>
            ) : imageUrl ? (
                <img src={imageUrl} alt={title} className="object-cover w-full h-full transition-transform duration-300 group-hover:scale-105" />
            ) : (
                <div className="w-full h-full flex items-center justify-center bg-gray-800">
                   <PhotoIcon />
                </div>
            )}
            {isLoading && !imageUrl && !isError && <LoadingSpinner />}
            
            {canInteract && (
                 <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 pointer-events-none">
                    <ZoomIcon />
                </div>
            )}

            {canInteract && (
                <a
                    href={imageUrl}
                    download={fileName}
                    className="absolute bottom-2 right-2 z-20 p-2 bg-gray-900/50 rounded-full text-white hover:bg-indigo-600/80 backdrop-blur-sm transition-all duration-300 opacity-0 group-hover:opacity-100"
                    title="Download image"
                    aria-label={`Download ${title}`}
                    onClick={(e) => e.stopPropagation()}
                >
                    <DownloadIcon />
                </a>
            )}
        </div>
    );
};


// Main App Component
const App: React.FC = () => {
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imageBase64, setImageBase64] = useState<string | null>(null);
    const [generatedImages, setGeneratedImages] = useState<Record<string, string | null>>({});
    const [isGenerating, setIsGenerating] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [showUpdatePrompt, setShowUpdatePrompt] = useState<boolean>(false);
    const [updatePrompt, setUpdatePrompt] = useState<string>('');
    const [promptHistory, setPromptHistory] = useState<string[]>([]);
    const [zoomedImage, setZoomedImage] = useState<{ url: string; title: string } | null>(null);
    const [isChangelogVisible, setIsChangelogVisible] = useState<boolean>(false);
    const [changelogContent, setChangelogContent] = useState<string>('');
    const [quality, setQuality] = useState<'standard' | 'high'>('standard');

    // Load prompt history from localStorage on initial render
    useEffect(() => {
        try {
            const savedHistory = localStorage.getItem('aiAngleGenerator_promptHistory');
            if (savedHistory) {
                setPromptHistory(JSON.parse(savedHistory));
            }
        } catch (err) {
            console.error("Failed to load prompt history:", err);
        }
    }, []);

    // Save prompt history to localStorage whenever it changes
    useEffect(() => {
        try {
            localStorage.setItem('aiAngleGenerator_promptHistory', JSON.stringify(promptHistory));
        } catch (err) {
            console.error("Failed to save prompt history:", err);
        }
    }, [promptHistory]);

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setZoomedImage(null);
                setIsChangelogVisible(false);
            }
        };

        window.addEventListener('keydown', handleKeyDown);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, []);
    
    useEffect(() => {
        fetch('/changelog.md')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Changelog file not found');
                }
                return response.text();
            })
            .then(text => setChangelogContent(text))
            .catch(err => {
                console.error("Failed to fetch changelog:", err)
                setChangelogContent("# Changelog\n\nCould not load changelog.");
            });
    }, []);

    const handleImageUpload = (file: File, base64: string) => {
        setImageFile(file);
        setImageBase64(base64);
        setGeneratedImages({});
        setError(null);
        setShowUpdatePrompt(false);
        setUpdatePrompt('');
    };

    const handleGenerate = async () => {
        if (!imageFile || !imageBase64) {
            setError("Please upload an image first.");
            return;
        }

        setIsGenerating(true);
        setError(null);
        setShowUpdatePrompt(false);
        
        const initialImages: Record<string, string | null> = {};
        CAMERA_ANGLES.forEach(angle => {
            initialImages[angle.id] = null;
        });
        initialImages['centralShot'] = imageBase64;
        setGeneratedImages(initialImages);
        
        const anglesToGenerate = CAMERA_ANGLES.filter(angle => angle.id !== 'centralShot');
        const qualitySuffix = quality === 'high' ? ', ensuring high detail and high resolution' : '';

        for (const angle of anglesToGenerate) {
            await sleep(75000); // Wait 75 seconds to avoid rate-limiting
            try {
                const mimeType = imageFile.type;
                const base64Data = imageBase64.split(',')[1];
                const finalPrompt = angle.prompt + qualitySuffix;
                const resultUrl = await generateImageAngle(base64Data, mimeType, finalPrompt, 'gemini-2.5-flash-image-preview');
                setGeneratedImages(prev => ({ ...prev, [angle.id]: resultUrl }));
            } catch (angleError) {
                console.error(`Failed to generate ${angle.title}:`, angleError);
                setGeneratedImages(prev => ({ ...prev, [angle.id]: 'error' }));
                setError((currentError) => {
                    if (currentError) return currentError; // Keep the first error
                    if (angleError instanceof Error) return angleError.message;
                    return "An unknown error occurred during generation.";
                });
                // If we hit a rate limit, stop trying to generate more.
                if (angleError instanceof Error && angleError.message.toLowerCase().includes('quota')) {
                    break;
                }
            }
        }
        
        setIsGenerating(false);
    };

    const handleUpdate = async () => {
        const trimmedPrompt = updatePrompt.trim();
        if (!trimmedPrompt) {
            setError("Please enter an update prompt.");
            return;
        }

        setPromptHistory(prevHistory => {
            const updatedHistory = [trimmedPrompt, ...prevHistory.filter(p => p !== trimmedPrompt)];
            return updatedHistory.slice(0, 5);
        });

        setIsGenerating(true);
        setError(null);

        const imagesToUpdate = CAMERA_ANGLES
            .filter(angle => angle.id !== 'centralShot' && generatedImages[angle.id] && generatedImages[angle.id] !== 'error')
            .map(angle => ({
                id: angle.id,
                currentImageUrl: generatedImages[angle.id],
            }));
        
        const qualitySuffix = quality === 'high' ? ', ensuring high detail and high resolution' : '';
        const finalPrompt = trimmedPrompt + qualitySuffix;

        for (const { id, currentImageUrl } of imagesToUpdate) {
             if (!currentImageUrl) continue;
            await sleep(75000); // Wait 75 seconds to avoid rate-limiting
            try {
                const mimeType = currentImageUrl.substring(currentImageUrl.indexOf(":") + 1, currentImageUrl.indexOf(";"));
                const base64Data = currentImageUrl.split(',')[1];
                
                const resultUrl = await generateImageAngle(base64Data, mimeType, finalPrompt, 'gemini-2.5-flash-image-preview');
                setGeneratedImages(prev => ({ ...prev, [id]: resultUrl }));
            } catch (angleError) {
                console.error(`Failed to update ${id}:`, angleError);
                setGeneratedImages(prev => ({ ...prev, [id]: 'error' }));
                setError((currentError) => {
                    if (currentError) return currentError;
                    if (angleError instanceof Error) return angleError.message;
                    return "An unknown error occurred during update.";
                });
                if (angleError instanceof Error && angleError.message.toLowerCase().includes('quota')) {
                    break;
                }
            }
        }

        setIsGenerating(false);
        setUpdatePrompt('');
    };
    
    const handleImageZoom = (url: string, title: string) => {
        setZoomedImage({ url, title });
    };


    const hasGeneratedImages = Object.keys(generatedImages).length > 0;

    return (
        <div className="min-h-screen bg-gray-900 text-gray-100 font-sans p-4 sm:p-6 lg:p-8">
            <main className="max-w-7xl mx-auto">
                <header className="text-center mb-10">
                    <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-500">
                        AI Camera Angle Generator
                    </h1>
                    <p className="mt-4 text-lg text-gray-400 max-w-2xl mx-auto">
                        Upload an image to generate a variety of camera perspectives, creating a complete visual report from a single shot.
                    </p>
                </header>

                <section className="mb-10">
                    <ImageUploader onImageUpload={handleImageUpload} imagePreview={imageBase64} />
                    {imageBase64 && (
                        <div className="mt-6 flex flex-col items-center gap-4">
                             <div className="w-full max-w-sm mb-2">
                                <fieldset>
                                    <legend className="text-sm font-semibold text-gray-300 mb-2 text-center">Output Quality</legend>
                                    <div className="flex justify-center gap-1 rounded-lg bg-gray-800 p-1">
                                        <label htmlFor="quality-standard" className={`w-full text-center px-4 py-2 text-sm rounded-md cursor-pointer transition-colors ${quality === 'standard' ? 'bg-indigo-600 text-white font-semibold shadow' : 'text-gray-400 hover:bg-gray-700'}`}>
                                            <input type="radio" id="quality-standard" name="quality" value="standard" checked={quality === 'standard'} onChange={() => setQuality('standard')} className="sr-only" />
                                            Standard
                                        </label>
                                        <label htmlFor="quality-high" className={`w-full text-center px-4 py-2 text-sm rounded-md cursor-pointer transition-colors ${quality === 'high' ? 'bg-indigo-600 text-white font-semibold shadow' : 'text-gray-400 hover:bg-gray-700'}`}>
                                            <input type="radio" id="quality-high" name="quality" value="high" checked={quality === 'high'} onChange={() => setQuality('high')} className="sr-only" />
                                            <span>High <span className="text-xs text-indigo-200">(Slower)</span></span>
                                        </label>
                                    </div>
                                </fieldset>
                            </div>
                             <div className="flex justify-center gap-4">
                                <button
                                    onClick={handleGenerate}
                                    disabled={isGenerating}
                                    className="flex items-center justify-center gap-2 px-8 py-3 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 disabled:bg-indigo-900 disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-300 transform hover:scale-105"
                                >
                                    <SparklesIcon/>
                                    {isGenerating ? 'Generating...' : 'Generate Angles'}
                                </button>
                                {hasGeneratedImages && !isGenerating && (
                                    <button
                                        onClick={() => setShowUpdatePrompt(prev => !prev)}
                                        className="flex items-center justify-center gap-2 px-8 py-3 bg-purple-600 text-white font-semibold rounded-lg shadow-md hover:bg-purple-700 transition-all duration-300 transform hover:scale-105"
                                    >
                                        <UpdateIcon/>
                                        Update
                                    </button>
                                )}
                            </div>
                            {isGenerating && (
                                <div className="text-sm text-gray-400 mt-4 text-center animate-fade-in max-w-md mx-auto p-3 bg-gray-800 rounded-lg border border-gray-700">
                                    <p className="font-semibold text-gray-300">Generating images sequentially to respect API rate limits.</p>
                                    <p className="mt-1">This process is slow and may take over 7 minutes to complete. Please be patient and do not close this window.</p>
                                </div>
                            )}
                            {showUpdatePrompt && (
                                <div className="w-full max-w-xl mt-4 p-4 bg-gray-800 rounded-lg shadow-lg animate-fade-in">
                                    <textarea
                                        value={updatePrompt}
                                        onChange={(e) => setUpdatePrompt(e.target.value)}
                                        placeholder="e.g., 'make it nighttime', 'add a futuristic cyberpunk style'"
                                        className="w-full p-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors"
                                        rows={3}
                                    />
                                    {promptHistory.length > 0 && (
                                        <div className="mt-3">
                                            <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Recent Prompts</h4>
                                            <div className="flex flex-wrap gap-2">
                                                {promptHistory.map((prompt, index) => (
                                                    <button
                                                        key={`${index}-${prompt}`}
                                                        onClick={() => setUpdatePrompt(prompt)}
                                                        className="px-3 py-1 text-sm bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-full transition-colors duration-200"
                                                        title={`Use prompt: "${prompt}"`}
                                                    >
                                                        {prompt}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                    <button
                                        onClick={handleUpdate}
                                        disabled={isGenerating || !updatePrompt.trim()}
                                        className="mt-4 w-full flex items-center justify-center gap-2 px-6 py-2 bg-purple-600 text-white font-semibold rounded-lg shadow-md hover:bg-purple-700 disabled:bg-purple-900 disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
                                    >
                                        <SparklesIcon/>
                                        Apply Updates
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </section>
                
                {error && (
                    <div className="flex items-start gap-4 my-6 p-4 bg-red-900/40 border border-red-700 text-red-200 rounded-lg animate-fade-in" role="alert">
                        <div className="flex-shrink-0 pt-1">
                             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <div>
                            <h3 className="font-semibold text-red-300">An error occurred during generation</h3>
                            <p className="text-sm mt-1">{error}</p>
                        </div>
                    </div>
                )}
                
                {hasGeneratedImages && (
                    <section>
                         <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            {CAMERA_ANGLES.map(angle => (
                                <GeneratedImageCard
                                    key={angle.id}
                                    title={angle.title}
                                    imageUrl={generatedImages[angle.id]}
                                    isLoading={isGenerating && !generatedImages[angle.id]}
                                    onImageClick={handleImageZoom}
                                />
                            ))}
                        </div>
                    </section>
                )}
            </main>
             <footer className="text-center mt-12 text-gray-500 text-sm">
                 <div className="flex justify-center items-center gap-6">
                    <button
                        onClick={() => setIsChangelogVisible(true)}
                        className="inline-flex items-center gap-2 hover:text-indigo-400 transition-colors"
                        aria-label="View application changelog"
                    >
                        <ChangelogIcon />
                        <span>Changelog</span>
                    </button>
                </div>
                <p className="mt-4">Powered by Gemini API</p>
            </footer>
            {zoomedImage && (
                <div
                    className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4 animate-fade-in"
                    onClick={() => setZoomedImage(null)}
                    role="dialog"
                    aria-modal="true"
                    aria-label="Image zoom view"
                >
                    <button
                        onClick={() => setZoomedImage(null)}
                        className="absolute top-4 right-4 text-white hover:text-gray-300 transition-colors z-50 p-2 bg-gray-900/50 rounded-full hover:bg-gray-700/80 backdrop-blur-sm"
                        aria-label="Close"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                    <div className="relative animate-zoom-in" onClick={(e) => e.stopPropagation()}>
                         <img
                            src={zoomedImage.url}
                            alt={zoomedImage.title}
                            className="max-w-[90vw] max-h-[85vh] object-contain rounded-lg shadow-2xl"
                        />
                        <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent rounded-b-lg flex justify-between items-center">
                            <p className="text-white font-semibold text-lg">{zoomedImage.title}</p>
                            <a
                                href={zoomedImage.url}
                                download={`${slugify(zoomedImage.title)}.png`}
                                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 transition-all transform hover:scale-105"
                                title="Download image"
                                aria-label={`Download ${zoomedImage.title}`}
                            >
                                <DownloadIcon />
                                <span>Download</span>
                            </a>
                        </div>
                    </div>
                </div>
            )}
            {isChangelogVisible && (
                 <div
                    className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4 animate-fade-in"
                    onClick={() => setIsChangelogVisible(false)}
                    role="dialog"
                    aria-modal="true"
                    aria-label="Changelog"
                >
                    <button
                        onClick={() => setIsChangelogVisible(false)}
                        className="absolute top-4 right-4 text-white hover:text-gray-300 transition-colors z-50"
                        aria-label="Close"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                    <div 
                        className="relative animate-zoom-in bg-gray-800 rounded-lg shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 sm:p-8"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <Changelog content={changelogContent} />
                    </div>
                </div>
            )}
        </div>
    );
};

export default App;
