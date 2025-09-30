
export interface CameraAngle {
    id: string;
    title: string;
    prompt: string;
}

export const CAMERA_ANGLES: CameraAngle[] = [
    {
        id: 'longShot',
        title: 'Long Shot',
        prompt: 'Generate a long shot of this scene, showing the full context and environment around the main subject. Pull the camera back.'
    },
    {
        id: 'mediumShot',
        title: 'Medium Shot',
        prompt: 'Generate a medium shot of the main subject in this scene, typically showing them from the waist up.'
    },
    {
        id: 'dutchAngle',
        title: 'Dutch Angle',
        prompt: 'Generate this scene with a Dutch angle, tilting the camera to create a sense of unease or dynamism.'
    },
    {
        id: 'centralShot',
        title: 'Central Shot',
        prompt: 'This is the original image.' // This is a placeholder, it won't be sent to the API
    },
    {
        id: 'overTheShoulderShot',
        title: 'Over-the-Shoulder',
        prompt: 'Generate an over-the-shoulder shot, positioning the camera behind a person or object to give the viewer a sense of being in the scene.'
    },
    {
        id: 'closeUp',
        title: 'Close-Up',
        prompt: 'Generate a close-up shot of the main subject\'s face or a key detail in this scene. Fill the frame with the subject.'
    },
    {
        id: 'sideShot',
        title: 'Side Shot',
        prompt: 'Generate a side shot of the main subject in this scene, showing their profile. Change the camera angle to be from the side.'
    },
];
