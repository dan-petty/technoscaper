/** Units of the drawing for one AU, the distance from the Sun to Earth. */
export const AU = .11;
/** The hours that light and radio need for a distance in AU. Light needs 499 seconds for one AU. */
export const hours = au => au * 499.005 / 3600;
