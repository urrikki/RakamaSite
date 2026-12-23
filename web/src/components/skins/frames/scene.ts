// Outils communs aux scenes en rendu 3D (voir le skill cartes-evenement, 5 terdecies)

/** courbe CSS linear() a partir d'une fonction de 0 a 1 */
export const courbe = (f: (t: number) => number, n = 40) => `linear(${Array.from({ length: n + 1 }, (_, i) => f(i / n).toFixed(4)).join(",")})`;

/** depart et arrivee doux */
export const doux = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

/** vitesse d'un translateZ(-de em) vers translateZ(-a em) : la taille apparente change regulierement */
export const zoom = (de: number, a: number, oeil = 40) => {
  const s0 = oeil / (oeil + de);
  const s1 = oeil / (oeil + a);
  return courbe((t) => (de - (oeil / (s0 * Math.pow(s1 / s0, doux(t))) - oeil)) / (de - a));
};
