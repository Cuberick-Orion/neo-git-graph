export interface CheckboxDropdownOption {
  name: string;
  value: string;
  checked: boolean;
}

export type CheckboxDropdownChange =
  | { type: "toggle"; value: string; checked: boolean }
  | { type: "selectAll" }
  | { type: "clearAll"; values: string[] };

export class CheckboxDropdown {
  private options: CheckboxDropdownOption[] = [];
  private dropdownVisible = false;
  private readonly changeCallback: (change: CheckboxDropdownChange) => void;

  private readonly elem: HTMLElement;
  private readonly currentValueElem: HTMLDivElement;
  private readonly menuElem: HTMLDivElement;
  private readonly optionsElem: HTMLDivElement;
  private readonly noResultsElem: HTMLDivElement;
  private readonly filterInput: HTMLInputElement;

  constructor(
    id: string,
    dropdownType: string,
    changeCallback: (change: CheckboxDropdownChange) => void
  ) {
    this.changeCallback = changeCallback;
    this.elem = document.getElementById(id)!;
    this.elem.classList.add("checkboxDropdown");

    this.currentValueElem = document.createElement("div");
    this.currentValueElem.className = "dropdownCurrentValue";
    this.currentValueElem.tabIndex = 0;
    this.currentValueElem.setAttribute("role", "button");
    this.currentValueElem.setAttribute("aria-haspopup", "true");
    this.currentValueElem.setAttribute("aria-expanded", "false");

    this.menuElem = document.createElement("div");
    this.menuElem.className = "dropdownMenu";

    const filter = document.createElement("div");
    filter.className = "dropdownFilter";
    this.filterInput = document.createElement("input");
    this.filterInput.className = "dropdownFilterInput";
    this.filterInput.placeholder = l10n.filterPlaceholder.replace("{0}", dropdownType);
    filter.appendChild(this.filterInput);
    this.menuElem.appendChild(filter);

    const actions = document.createElement("div");
    actions.className = "checkboxDropdownActions";
    actions.appendChild(this.createAction(l10n.selectAll, () => this.selectAll()));
    actions.appendChild(this.createAction(l10n.clearAll, () => this.clearAll()));
    this.menuElem.appendChild(actions);

    this.optionsElem = document.createElement("div");
    this.optionsElem.className = "dropdownOptions";
    this.menuElem.appendChild(this.optionsElem);

    this.noResultsElem = document.createElement("div");
    this.noResultsElem.className = "dropdownNoResults";
    this.noResultsElem.textContent = l10n.noResultsFound;
    this.menuElem.appendChild(this.noResultsElem);

    this.elem.appendChild(this.currentValueElem);
    this.elem.appendChild(this.menuElem);

    this.currentValueElem.addEventListener("click", () => this.toggle());
    this.currentValueElem.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        this.toggle();
      }
    });
    this.menuElem.addEventListener("click", (event) => event.stopPropagation());
    this.filterInput.addEventListener("input", () => this.filter());
    document.addEventListener("click", (event) => {
      if (this.dropdownVisible && !(event.target as Element).closest(`#${id}`)) this.close();
    });
    document.addEventListener("contextmenu", () => this.close(), true);
    document.addEventListener("keyup", (event) => {
      if (event.key === "Escape") this.close();
    });
    window.addEventListener("resize", () => {
      if (this.dropdownVisible) this.positionMenu();
    });
  }

  public setOptions(options: CheckboxDropdownOption[]) {
    this.options = options;
    this.render();
  }

  public refresh() {
    if (this.options.length > 0) this.render();
  }

  private createAction(text: string, onClick: () => void) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "checkboxDropdownAction";
    button.textContent = text;
    button.addEventListener("click", onClick);
    return button;
  }

  private toggle() {
    if (this.dropdownVisible) {
      this.close();
    } else {
      this.open();
    }
  }

  private open() {
    this.dropdownVisible = true;
    this.elem.classList.add("dropdownOpen");
    this.currentValueElem.setAttribute("aria-expanded", "true");
    this.filterInput.value = "";
    this.filter();
    this.positionMenu();
    this.filterInput.focus();
  }

  private close() {
    this.dropdownVisible = false;
    this.elem.classList.remove("dropdownOpen");
    this.currentValueElem.setAttribute("aria-expanded", "false");
  }

  private selectAll() {
    if (this.options.every((option) => option.checked)) return;
    for (const option of this.options) option.checked = true;
    this.render();
    this.changeCallback({ type: "selectAll" });
  }

  private clearAll() {
    if (this.options.every((option) => !option.checked)) return;
    for (const option of this.options) option.checked = false;
    this.render();
    this.changeCallback({ type: "clearAll", values: this.options.map((option) => option.value) });
  }

  private render() {
    this.elem.classList.toggle("loaded", this.options.length > 0);
    const selected = this.options.filter((option) => option.checked).length;
    this.currentValueElem.textContent =
      selected === this.options.length
        ? l10n.allAuthors
        : selected === 0
          ? l10n.noAuthors
          : l10n.selectedAuthors
              .replace("{0}", selected.toString())
              .replace("{1}", this.options.length.toString());

    this.optionsElem.replaceChildren();
    for (const option of this.options) {
      const label = document.createElement("label");
      label.className = "dropdownOption checkboxDropdownOption";
      label.title = option.name;
      label.dataset.value = option.value;

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = option.checked;
      checkbox.addEventListener("change", () => {
        option.checked = checkbox.checked;
        this.updateSummary();
        this.changeCallback({ type: "toggle", value: option.value, checked: option.checked });
      });

      const name = document.createElement("span");
      name.textContent = option.name;
      label.append(checkbox, name);
      this.optionsElem.appendChild(label);
    }
    this.filter();
    if (this.dropdownVisible) this.positionMenu();
  }

  private positionMenu() {
    const viewportPadding = 8;
    this.menuElem.style.left = "0";
    this.menuElem.style.right = "auto";

    const rect = this.menuElem.getBoundingClientRect();
    let left = 0;
    if (rect.right > window.innerWidth - viewportPadding) {
      left -= rect.right - (window.innerWidth - viewportPadding);
    }
    if (rect.left + left < viewportPadding) left += viewportPadding - (rect.left + left);
    this.menuElem.style.left = `${left}px`;
  }

  private updateSummary() {
    const selected = this.options.filter((option) => option.checked).length;
    this.currentValueElem.textContent =
      selected === this.options.length
        ? l10n.allAuthors
        : selected === 0
          ? l10n.noAuthors
          : l10n.selectedAuthors
              .replace("{0}", selected.toString())
              .replace("{1}", this.options.length.toString());
  }

  private filter() {
    const value = this.filterInput.value.toLowerCase();
    let matches = false;
    for (let i = 0; i < this.options.length; i++) {
      const match = this.options[i].name.toLowerCase().includes(value);
      (this.optionsElem.children[i] as HTMLElement).style.display = match ? "flex" : "none";
      matches ||= match;
    }
    this.noResultsElem.style.display = matches ? "none" : "block";
  }
}
