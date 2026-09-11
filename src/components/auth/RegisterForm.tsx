import React from 'react';
import {useNavigate} from 'react-router-dom';
import {useForm, SubmitHandler} from 'react-hook-form';
import {Link} from 'react-router-dom';
import './RegisterForm.css';
import type User from "../../common/User";
import HttpClient from "../../common/HttpClient";

export interface RegisterFormProps {

    isLoading?: boolean;
    error?: string | null;
}

const RegisterForm: React.FC<RegisterFormProps> = ({isLoading = false, error = null}) => {
    const {
        register,
        handleSubmit,
        formState: {errors},
    } = useForm<User>({
        defaultValues: {
            user_name: '',
            user_last_name: '',
            user_email: '',
            user_password: '',
        },
    });

    const navigate = useNavigate();

    const submit: SubmitHandler<User> = async (data) => {

        const status = await new HttpClient().Register(data);
        if (status === 201) {
            alert('user created successfully.');
            navigate('/')

        }
        if (status === 409) {
            alert('user already exists');
        }


    };

    return (
        <div className="rf">
            <form className="rf-form" onSubmit={handleSubmit(submit)}>
                <h2 className="rf-form__title">Create account</h2>

                <div className="rf-field">
                    <label className="rf-field__label" htmlFor="user_name">
                        First name
                    </label>
                    <input
                        id="user_name"
                        type="text"
                        autoComplete="given-name"
                        className={`rf-input${errors.user_name ? ' rf-input--error' : ''}`}
                        {...register('user_name', {
                            required: 'Enter your first name',
                            minLength: {value: 2, message: 'At least 2 characters'},
                        })}
                    />
                    {errors.user_name && (
                        <span className="rf-field__error">{errors.user_name.message}</span>
                    )}
                </div>

                <div className="rf-field">
                    <label className="rf-field__label" htmlFor="user_last_name">
                        Last name
                    </label>
                    <input
                        id="user_last_name"
                        type="text"
                        autoComplete="family-name"
                        className={`rf-input${errors.user_last_name ? ' rf-input--error' : ''}`}
                        {...register('user_last_name', {
                            required: 'Enter your last name',
                            minLength: {value: 2, message: 'At least 2 characters'},
                        })}
                    />
                    {errors.user_last_name && (
                        <span className="rf-field__error">{errors.user_last_name.message}</span>
                    )}
                </div>

                <div className="rf-field">
                    <label className="rf-field__label" htmlFor="user_email">
                        Email
                    </label>
                    <input
                        id="user_email"
                        type="email"
                        autoComplete="email"
                        className={`rf-input${errors.user_email ? ' rf-input--error' : ''}`}
                        {...register('user_email', {
                            required: 'Enter your email',
                            pattern: {
                                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                                message: 'Enter a valid email',
                            },
                        })}
                    />
                    {errors.user_email && (
                        <span className="rf-field__error">{errors.user_email.message}</span>
                    )}
                </div>

                <div className="rf-field">
                    <label className="rf-field__label" htmlFor="user_password">
                        Password
                    </label>
                    <input
                        id="user_password"
                        type="password"
                        autoComplete="new-password"
                        className={`rf-input${errors.user_password ? ' rf-input--error' : ''}`}
                        {...register('user_password', {
                            required: 'Enter a password',
                            minLength: {value: 8, message: 'At least 8 characters'},
                        })}
                    />
                    {errors.user_password && (
                        <span className="rf-field__error">{errors.user_password.message}</span>
                    )}
                </div>

                {error && <p className="rf-form__error">{error}</p>}

                <div className="rf-form__actions">
                    <button type="submit" className="rf-submit" disabled={isLoading}>
                        {isLoading ? 'Creating…' : 'Sign up'}
                    </button>

                    <Link className="rf-secondary" to="/login">
                        I already have an account
                    </Link>
                </div>
            </form>
        </div>
    );
};

export default RegisterForm;
