// Entry for the lazily loaded 3D chunk: the shared kit plus every page's scenes.
import { mountScene, registerScenes } from "./scenes";
import { pageScenes } from "./pageScenes";

registerScenes(pageScenes);

export { mountScene };
