import {bodySelection} from './body-selections';
import type {Atlas,Concept} from './anatomy';
import {detailedEyeConcept,eyeSelectionForTerm,restoredEyeAssemblyChoice} from './eye-membership';

/** Preserve an explicitly requested concept only for its complete mesh set.
 * A partial region, mixed selection or ambiguous name must keep its own identity.
 */
export function requestedSelectionChoice(atlas:Atlas,terms:string[],selected:string[]):Concept|null{
 const requested=[...new Set(terms)];
 if(requested.length!==1||!selected.length)return null;
 const term=requested[0];
 if(eyeSelectionForTerm(atlas,term)){const eye=restoredEyeAssemblyChoice(atlas,selected);if(eye)return eye;}
 const id=detailedEyeConcept(atlas,term)?.id??bodySelection(atlas,term)?.id??term;
 const exact=atlas.concepts.filter(concept=>concept.id===id);
 const retired=atlas.parts.find(part=>part.id===term&&part.suppressed&&part.replacementParts?.length);
 const replacementConcept=retired?atlas.concepts.filter(concept=>concept.id===retired.conceptId):[];
 const matches=exact.length?exact:replacementConcept.length?replacementConcept:atlas.concepts.filter(concept=>concept.name.toLowerCase()===term.toLowerCase());
 if(matches.length!==1)return null;
 const concept=matches[0],pieces=new Set(selected),elements=new Set(concept.elements);
 return elements.size===pieces.size&&[...elements].every(id=>pieces.has(id))?concept:null;
}
