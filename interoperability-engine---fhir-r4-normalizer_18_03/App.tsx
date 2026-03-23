import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowRight,
  Copy,
  Trash2,
  Upload,
  FileText,
  Download,
  History as HistoryIcon
} from 'lucide-react';

import { fhirService } from './services/geminiService';
import { ConversionStatus, InteropState } from './types';
import JsonViewer from './components/JsonViewer';
import ResourceBadge from './components/ResourceBadge';

const SAMPLE_DATA = `PATIENT RECORD - ADMISSION SUMMARY
Patient: Rajesh Kumar, 45M, ABHA ID: 91-8273-1234-9012
Date: Oct 12, 2023
Complaint: Severe abdominal pain for 2 days. Nausea present.
Vital Signs: BP 140/90, HR 88, Temp 99F.
Diagnosis: Suspected Acute Appendicitis.
Orders: CT Abdomen, CBC, RFT.
Meds: Tab Pantocid 40mg OD, Inj Voveran SOS.
Facility: Apollo Hospital, Bangalore.
Doctor: Dr. S. Murthy (Reg No: 12345)`;

const App: React.FC = () => {

  const [state, setState] = useState<InteropState>({
    inputText: '',
    outputBundle: null,
    status: ConversionStatus.IDLE,
    error: null,
    history: []
  });

  const [selectedResource, setSelectedResource] = useState<string>("Bundle");
  const [copyStatus, setCopyStatus] = useState<string | null>(null);
  const [validationResult, setValidationResult] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('fhir_history');
    if (saved) {
      try {
        setState(prev => ({ ...prev, history: JSON.parse(saved) }));
      } catch {
        console.error("History load failed");
      }
    }
  }, []);

  const handleConvert = async () => {

    if (!state.inputText.trim()) return;

    setState(prev => ({ ...prev, status: ConversionStatus.PROCESSING }));

    try {

      const bundle = await fhirService.convertToFhir(state.inputText);

      const newItem = {
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        inputSnippet: state.inputText.slice(0, 80),
        resourceCount: bundle.entry.length
      };

      const updatedHistory = [newItem, ...state.history].slice(0, 10);

      localStorage.setItem("fhir_history", JSON.stringify(updatedHistory));

      setSelectedResource("Bundle");

      setState(prev => ({
        ...prev,
        outputBundle: bundle,
        status: ConversionStatus.SUCCESS,
        history: updatedHistory
      }));

    } catch (err: any) {

      setState(prev => ({
        ...prev,
        status: ConversionStatus.ERROR,
        error: err.message
      }));

    }

  };

  const handleCopy = () => {

    if (!state.outputBundle) return;

    navigator.clipboard.writeText(JSON.stringify(state.outputBundle, null, 2));

    setCopyStatus("Copied!");

    setTimeout(() => setCopyStatus(null), 2000);

  };

  const handleDownload = () => {

    if (!state.outputBundle) return;

    const blob = new Blob(
      [JSON.stringify(state.outputBundle, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "fhir_bundle.json";
    a.click();

    URL.revokeObjectURL(url);

  };

  const handleValidate = () => {

    if (!state.outputBundle) {
      setValidationResult("No FHIR data to validate");
      return;
    }

    try {

      const bundle = state.outputBundle;

      if (bundle.resourceType !== "Bundle") {
        throw new Error("Bundle resourceType must be 'Bundle'");
      }

      if (!bundle.type) {
        throw new Error("Bundle type missing");
      }

      if (!bundle.entry || bundle.entry.length === 0) {
        throw new Error("Bundle has no entries");
      }

      bundle.entry.forEach((entry: any, index: number) => {

        const resource = entry.resource;

        if (!resource) {
          throw new Error(`Entry ${index} missing resource`);
        }

        if (!resource.resourceType) {
          throw new Error(`Entry ${index} missing resourceType`);
        }

        if (resource.resourceType === "Patient") {

          if (!resource.name || resource.name.length === 0) {
            throw new Error("Patient name missing");
          }

        }

        if (resource.resourceType === "Observation") {

          if (!resource.valueQuantity) {
            throw new Error("Observation value missing");
          }

        }

        if (resource.resourceType === "DiagnosticReport") {

          if (!resource.status) {
            throw new Error("DiagnosticReport status missing");
          }

        }

      });

      setValidationResult("FHIR Validation Successful ✅");

    } catch (error: any) {

      setValidationResult("FHIR Validation Failed ❌: " + error.message);

    }

  };

  const triggerUpload = () => fileInputRef.current?.click();

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {

    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = ev => {
      if (typeof ev.target?.result === "string") {
        setState(prev => ({ ...prev, inputText: ev.target?.result as string }));
      }
    };

    reader.readAsText(file);

  };

  const clearAll = () => {

    setState(prev => ({
      ...prev,
      inputText: '',
      outputBundle: null,
      status: ConversionStatus.IDLE
    }));

    setValidationResult(null);

  };

  const loadSample = () => {

    setState(prev => ({
      ...prev,
      inputText: SAMPLE_DATA
    }));

  };

  const resourceCounts = state.outputBundle?.entry.reduce((acc, entry) => {

    const type = entry.resource.resourceType;

    acc[type] = (acc[type] || 0) + 1;

    return acc;

  }, {} as Record<string, number>);

  const filteredBundle = state.outputBundle
    ? selectedResource === "Bundle"
      ? state.outputBundle
      : {
          ...state.outputBundle,
          entry: state.outputBundle.entry.filter(
            (e: any) => e.resource.resourceType === selectedResource
          )
        }
    : null;

  return (

    <div className="min-h-screen bg-[#0b1220] text-white p-6">

      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        onChange={handleFileUpload}
      />

      <div className="grid lg:grid-cols-12 gap-6">

        <div className="lg:col-span-5 flex flex-col gap-4">

          <textarea
            value={state.inputText}
            onChange={e =>
              setState(prev => ({ ...prev, inputText: e.target.value }))
            }
            className="h-[420px] p-4 rounded-xl bg-slate-900 border border-slate-700"
          />

          <div className="flex gap-2 flex-wrap">

            <button
              onClick={triggerUpload}
              className="flex items-center gap-2 px-3 py-2 bg-slate-700 rounded"
            >
              <Upload size={16} /> Upload
            </button>

            <button
              onClick={loadSample}
              className="flex items-center gap-2 px-3 py-2 bg-slate-700 rounded"
            >
              <FileText size={16} /> Sample
            </button>

            <button
              onClick={clearAll}
              className="flex items-center gap-2 px-3 py-2 bg-red-600 rounded"
            >
              <Trash2 size={16} /> Clear
            </button>

            <button
              onClick={handleCopy}
              className="flex items-center gap-2 px-3 py-2 bg-green-600 rounded"
            >
              <Copy size={16} /> {copyStatus || "Copy FHIR"}
            </button>

            <button
              onClick={handleDownload}
              className="flex items-center gap-2 px-3 py-2 bg-blue-600 rounded"
            >
              <Download size={16} /> Download FHIR
            </button>

            <button
              onClick={handleValidate}
              className="flex items-center gap-2 px-3 py-2 bg-purple-600 rounded"
            >
              Validate FHIR
            </button>

          </div>

          {validationResult && (
            <div className="bg-slate-800 p-2 rounded text-sm">
              {validationResult}
            </div>
          )}

          <button
            onClick={handleConvert}
            className="h-12 bg-blue-600 rounded-xl flex items-center justify-center gap-2"
          >
            Process & Convert to FHIR
            <ArrowRight size={18} />
          </button>

        </div>

        <div className="lg:col-span-7 flex flex-col gap-4">

          {state.status === ConversionStatus.SUCCESS && state.outputBundle && (

            <>

              <div className="text-sm text-slate-400">
                Total Resources Generated: {state.outputBundle.entry.length}
              </div>

              <div className="flex flex-wrap gap-2 bg-slate-900 p-3 rounded">

                <div onClick={() => setSelectedResource("Bundle")}>
                  <ResourceBadge
                    type="Bundle"
                    count={state.outputBundle.entry.length}
                  />
                </div>

                {Object.entries(resourceCounts || {}).map(([type, count]) => (
                  <div key={type} onClick={() => setSelectedResource(type)}>
                    <ResourceBadge type={type} count={count} />
                  </div>
                ))}

              </div>

              <div className="flex-1 bg-[#0a0f1c] rounded p-4 overflow-auto">

                <JsonViewer data={filteredBundle} />

              </div>

            </>

          )}

        </div>

      </div>

      {state.history.length > 0 && (

        <div className="mt-8 bg-slate-900 p-4 rounded">

          <div className="flex items-center gap-2 mb-3">
            <HistoryIcon size={18} />
            <span className="font-semibold">Conversion History</span>
          </div>

          {state.history.map(item => (

            <div
              key={item.id}
              className="text-sm border-b border-slate-700 py-2"
            >
              {item.inputSnippet}...
            </div>

          ))}

        </div>

      )}

    </div>

  );

};

export default App;