export default class AppHelpers {

  toggleClassIf(selector, classes1, classes2, callback) {
    document.querySelectorAll(selector).forEach(el =>
      this.toggleElementClassIf(el, classes1, classes2, callback)
    );
    return this;
  }

  toggleElementClassIf(elements, classes1, classes2, callback) {
    const cls1 = Array.isArray(classes1) ? classes1 : classes1.split(' ');
    const cls2 = Array.isArray(classes2) ? classes2 : classes2.split(' ');
    const elementsArray = Array.isArray(elements) ? elements : [elements];

    elementsArray.forEach(el => {
      if (!el) return;
      const isCls1 = callback(el);
      el.classList.remove(...(isCls1 ? cls2 : cls1));
      el.classList.add(...(isCls1 ? cls1 : cls2));
    });

    return this;
  }

  element(selector) {
    if (typeof selector === 'object') return selector;
    if (selector === '.total-price' || selector === '.before-price') {
      return document.querySelectorAll(selector);
    }
    return document.querySelector(selector);
  }

  watchElement(name, selector) {
    this[name] = this.element(selector);
    return this;
  }

  watchElements(elements) {
    Object.entries(elements).forEach(([name, selector]) =>
      this.watchElement(name, selector)
    );
    return this;
  }

  on(action, element, callback, options = {}) {
    const target = typeof element === 'object' ? [this.element(element)] : document.querySelectorAll(element);
    target.forEach(el => el.addEventListener(action, callback, options));
    return this;
  }

  onClick(element, callback) {
    return this.on('click', element, callback);
  }

  onKeyUp(element, callback) {
    return this.on('keyup', element, callback);
  }

  all(selector, callback) {
    document.querySelectorAll(selector).forEach(callback);
    return this;
  }

  hideElement(element) {
    const el = this.element(element);
    if (el instanceof NodeList) {
      el.forEach(e => e.style.display = 'none');
    } else {
      el.style.display = 'none';
    }
    return this;
  }

  showElement(element, display = 'block') {
    const el = this.element(element);
    if (el instanceof NodeList) {
      el.forEach(e => e.style.display = display);
    } else {
      el.style.display = display;
    }
    return this;
  }

  removeClass(element, ...classNames) {
    const el = this.element(element);
    if (el instanceof NodeList) {
      el.forEach(e => e.classList.remove(...classNames));
    } else {
      el.classList.remove(...classNames);
    }
    return this;
  }

  addClass(element, ...classNames) {
    const el = this.element(element);
    if (el instanceof NodeList) {
      el.forEach(e => e.classList.add(...classNames));
    } else {
      el.classList.add(...classNames);
    }
    return this;
  }
}
