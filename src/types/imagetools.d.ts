/** Imports vite-imagetools : convention du projet, toujours terminer la
    query par "&as=picture" pour matcher ce module déclaré. */
declare module "*&as=picture" {
  const picture: {
    /** srcset par format, ex. { webp: "photo-480.webp 480w, ..." } */
    sources: Record<string, string>;
    img: { src: string; w: number; h: number };
  };
  export default picture;
}
