/**
 * @author alteredq / http://alteredqualia.com/
 */

class Clock {
  autoStart = true
  startTime = 0
  oldTime = 0
  elapsedTime = 0
  running = false
  constructor(autoStart) {
    this.autoStart = autoStart !== undefined ? autoStart : true
  }

  start() {
    this.startTime = (typeof performance === 'undefined' ? Date : performance).now() // see #10732

    this.oldTime = this.startTime
    this.elapsedTime = 0
    this.running = true
  }

  stop() {
    this.getElapsedTime()
    this.running = false
    this.autoStart = false
  }

  getElapsedTime() {
    this.getDelta()
    return this.elapsedTime
  }

  getDelta() {
    var diff = 0

    if (this.autoStart && !this.running) {
      this.start()
      return 0
    }

    if (this.running) {
      var newTime = (typeof performance === 'undefined' ? Date : performance).now()

      diff = (newTime - this.oldTime) / 1000
      this.oldTime = newTime

      this.elapsedTime += diff
    }

    return diff
  }
}

export { Clock }
