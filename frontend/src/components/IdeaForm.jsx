import React, {useState} from 'react';
import { isValidTitle } from '../validation.mjs';

function IdeaForm({ onSubmit, isSaving }){
    const [title, setTitle] = useState('');
    const [category, setCategory] = useState(''); 
    const [validationError, setValidationError] = useState('');
    
    const handleFormSubmit = async (e) => { 
        //Prevent Browser page reload
        e.preventDefault();
        setValidationError('');

        //Trim and validate title using helper function
        if(!isValidTitle(title) || !category.trim()){
            setValidationError('Please check your input. ');
            return;
        }

        //passing object to handler inside App.jsx
        const succeeded = await onSubmit({ 
            title: title.trim(), 
            category: category.trim(),
        });

        //Clear title text field after successful exection
        if(succeeded){
            setTitle('');
            setCategory('');
        }
    };

    return(
        <form onSubmit={handleFormSubmit}>
            <h3>Submit an Idea</h3>

            <div className="form-group">
                <label htmlFor ="idea-title">Idea Title:</label>
                <br />
                <input 
                id="idea-title"
                type="text"
                value={title}
                onChange={(e)=> setTitle(e.target.value)}
                disabled={isSaving}
                placeholder="e.g, Start a coding club"
                />
                {validationError &&(
                    <p className="validation-error" style={{ color: 'red', fontSize: '0.85rem'}}>⚠️ {validationError}</p>
                )}
            </div>

            <div className="form-group" style={{ marginTop: '10px', marginBottom: '15px'}}>
                <label htmlFor="idea-category">Category:</label>
                <br />
                <input
                    id="idea-category"
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    disabled={isSaving}
                    placeholder="e.g., Clubs, Events, Facilities"
                />
            </div>

            {/* Step 4 constraint: Prevent repeat submissions by locking the button */}
            <button type="submit" disabled={isSaving}>
                {isSaving ? 'Saving idea...' : 'Submit Entry'}
            </button>

        </form>
    );
}

export default IdeaForm;