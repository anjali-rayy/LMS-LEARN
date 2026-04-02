import { Input } from "../ui/input";
import { Label } from "../ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "../ui/select";
import { Textarea } from "../ui/textarea";

function FormControls({ formControls = [], formData, setFormData }) {
    function renderComponentByType(getControlItem) {
        let element = null;
        const currentControlItemValue = formData[getControlItem.name] || "";

        const commonProps = {
            id: getControlItem.name,
            name: getControlItem.name,
            placeholder: getControlItem.placeholder,
            value: currentControlItemValue,
        };

        switch (getControlItem.componentType) {
            case "input":
                element = (
                    <div style={$.inputWrap} className="fc-input-wrap">
                        <input
                            {...commonProps}
                            type={getControlItem.type}
                            style={$.input}
                            className="fc-input"
                            onChange={(e) =>
                                setFormData({ ...formData, [getControlItem.name]: e.target.value })
                            }
                        />
                    </div>
                );
                break;

            case "select":
                element = (
                    <Select
                        onValueChange={(value) =>
                            setFormData({ ...formData, [getControlItem.name]: value })
                        }
                        value={currentControlItemValue}
                    >
                        <SelectTrigger style={$.selectTrigger} className="fc-select-trigger">
                            <SelectValue placeholder={getControlItem.label} />
                        </SelectTrigger>
                        <SelectContent style={$.selectContent}>
                            {getControlItem.options?.length > 0
                                ? getControlItem.options.map((optionItem) => (
                                    <SelectItem
                                        key={optionItem.id}
                                        value={optionItem.id}
                                        style={$.selectItem}
                                        className="fc-select-item"
                                    >
                                        {optionItem.label}
                                    </SelectItem>
                                ))
                                : null}
                        </SelectContent>
                    </Select>
                );
                break;

            case "textarea":
                element = (
                    <div style={$.inputWrap} className="fc-input-wrap">
                        <textarea
                            {...commonProps}
                            rows={4}
                            style={$.textarea}
                            className="fc-input"
                            onChange={(e) =>
                                setFormData({ ...formData, [getControlItem.name]: e.target.value })
                            }
                        />
                    </div>
                );
                break;

            default:
                element = (
                    <div style={$.inputWrap} className="fc-input-wrap">
                        <input
                            {...commonProps}
                            type={getControlItem.type}
                            style={$.input}
                            className="fc-input"
                            onChange={(e) =>
                                setFormData({ ...formData, [getControlItem.name]: e.target.value })
                            }
                        />
                    </div>
                );
                break;
        }

        return element;
    }

    return (
        <>
            <style>{CSS}</style>
            <div style={$.formGrid}>
                {formControls.map((controlItem) => (
                    <div key={controlItem.name} style={$.fieldGroup}>
                        <label htmlFor={controlItem.name} style={$.label}>
                            {controlItem.label}
                        </label>
                        {renderComponentByType(controlItem)}
                    </div>
                ))}
            </div>
        </>
    );
}

export default FormControls;

// ── WARM SLATE THEME ─────────────────────────────────────────────────────────
const SLATE_PRIMARY = "#1E293B";
const SLATE_BORDER  = "#E2E8F0";
const SLATE_BG      = "#F8FAFC";
const TEXT_PRIMARY  = "#1E293B";
const TEXT_MUTED    = "#64748B";

const $ = {
    formGrid: {
        display: "flex",
        flexDirection: "column",
        gap: 18,
        fontFamily: "'DM Sans','Segoe UI',sans-serif",
    },
    fieldGroup: {
        display: "flex",
        flexDirection: "column",
        gap: 6,
    },
    label: {
        fontSize: 13,
        fontWeight: 600,
        color: TEXT_PRIMARY,
        letterSpacing: "0.1px",
    },
    inputWrap: {
        position: "relative",
    },
    input: {
        width: "100%",
        padding: "9px 13px",
        fontSize: 14,
        color: TEXT_PRIMARY,
        background: "#FFFFFF",
        border: `1.5px solid ${SLATE_BORDER}`,
        borderRadius: 10,
        outline: "none",
        transition: "all .2s ease",
        fontFamily: "'DM Sans','Segoe UI',sans-serif",
        boxSizing: "border-box",
    },
    textarea: {
        width: "100%",
        padding: "9px 13px",
        fontSize: 14,
        color: TEXT_PRIMARY,
        background: "#FFFFFF",
        border: `1.5px solid ${SLATE_BORDER}`,
        borderRadius: 10,
        outline: "none",
        resize: "vertical",
        transition: "all .2s ease",
        fontFamily: "'DM Sans','Segoe UI',sans-serif",
        boxSizing: "border-box",
        lineHeight: 1.6,
    },
    selectTrigger: {
        width: "100%",
        padding: "9px 13px",
        fontSize: 14,
        color: TEXT_PRIMARY,
        background: "#FFFFFF",
        border: `1.5px solid ${SLATE_BORDER}`,
        borderRadius: 10,
        fontFamily: "'DM Sans','Segoe UI',sans-serif",
        transition: "all .2s ease",
        cursor: "pointer",
    },
    selectContent: {
        background: "#FFFFFF",
        border: `1px solid ${SLATE_BORDER}`,
        borderRadius: 10,
        boxShadow: "0 8px 30px rgba(30,41,59,0.10)",
        fontFamily: "'DM Sans','Segoe UI',sans-serif",
        zIndex: 1000,
    },
    selectItem: {
        fontSize: 13,
        color: TEXT_PRIMARY,
        padding: "9px 14px",
        cursor: "pointer",
        borderRadius: 7,
        transition: "background .15s",
    },
};

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');

  .fc-input:focus {
    border-color: #1E293B !important;
    box-shadow: 0 0 0 3px rgba(30,41,59,0.08) !important;
    background: #FFFFFF !important;
  }
  .fc-input::placeholder { color: #94A3B8; }

  .fc-select-trigger:focus,
  .fc-select-trigger[data-state="open"] {
    border-color: #1E293B !important;
    box-shadow: 0 0 0 3px rgba(30,41,59,0.08) !important;
    outline: none !important;
  }
  .fc-select-item:hover,
  .fc-select-item[data-highlighted] {
    background: #F1F5F9 !important;
    color: #1E293B !important;
  }
  .fc-input-wrap:hover .fc-input {
    border-color: #94A3B8 !important;
  }
`;