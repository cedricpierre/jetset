import { Skeleton } from './skeleton.js'

export class ChatShimmer extends Skeleton {
  constructor() {
    super({
      width: '8rem',
      height: '0.8rem',
    })
    this.attr('aria-label', 'Assistant is responding')
  }
}
