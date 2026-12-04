import generated from '@content/profile-images.generated.json';
export type Picture = { src: string; width: number; height: number } | null;
export const { avatar, banner } = generated as { avatar: Picture; banner: Picture };
