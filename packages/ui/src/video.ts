import { type Value, Widget } from "../../dom/src/index.js";

export class Video extends Widget<HTMLVideoElement> {
    constructor(source: Value<string>) {
        super([], "video");
        this.src(source);
    }

    src(value: Value<string>): this {
        return this.attr("src", value);
    }
    alt(value: Value<string>): this {
        return this.attr("alt", value);
    }
    loading(value: Value<HTMLImageElement["loading"]>): this {
        return this.attr("loading", value);
    }
}
