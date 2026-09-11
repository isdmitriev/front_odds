import {useState} from 'react';
import {useNavigate} from "react-router-dom";
import {useForm, SubmitHandler} from 'react-hook-form';
import {Link} from 'react-router-dom';
import '../RegisterForm.css'
import LoginData from "../../../common/Login";
import {LoginResponse} from "../../../common/HttpClient";
import HttpClient from "../../../common/HttpClient";

export default function Login() {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const navigate = useNavigate();

    const {
        register,
        handleSubmit,
        formState: {errors},
    } = useForm<LoginData>({
        defaultValues: {
            email: '',
            password: '',
        },
    });

    const onSubmit: SubmitHandler<LoginData> = async (data) => {
        setIsLoading(true);
        setError(null);

        setIsLoading(false);

        const responseData: LoginResponse = await new HttpClient().Login(data);
        if (responseData.status === 200) {
            localStorage.setItem('access_token', responseData.token);
            navigate('/');
        } else {
            alert('invalid credentials');
        }


    };

    return (
        <div className="rf">
            <form className="rf-form" onSubmit={handleSubmit(onSubmit)}>
                <h2 className="rf-form__title">Sign in</h2>

                <div className="rf-field">
                    <label className="rf-field__label" htmlFor="email">
                        Email
                    </label>
                    <input
                        id="email"
                        type="email"
                        autoComplete="email"
                        className={`rf-input${errors.email ? ' rf-input--error' : ''}`}
                        {...register('email', {
                            required: 'Enter your email',
                            pattern: {
                                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                                message: 'Enter a valid email',
                            },
                        })}
                    />
                    {errors.email && <span className="rf-field__error">{errors.email.message}</span>}
                </div>

                <div className="rf-field">
                    <label className="rf-field__label" htmlFor="password">
                        Password
                    </label>
                    <input
                        id="password"
                        type="password"
                        autoComplete="current-password"
                        className={`rf-input${errors.password ? ' rf-input--error' : ''}`}
                        {...register('password', {
                            required: 'Enter your password',
                            minLength: {value: 8, message: 'At least 8 characters'},
                        })}
                    />
                    {errors.password && (
                        <span className="rf-field__error">{errors.password.message}</span>
                    )}
                </div>

                {error && <p className="rf-form__error">{error}</p>}

                <div className="rf-form__actions">
                    <button type="submit" className="rf-submit" disabled={isLoading}>
                        {isLoading ? 'Signing in…' : 'Sign in'}
                    </button>

                    <Link className="rf-secondary" to="/register">
                        Create an account
                    </Link>
                </div>
            </form>
        </div>
    );
}
