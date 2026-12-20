declare module "*.md?article" {
  const tokens: import("marked").Token[];
  export default tokens;
}
