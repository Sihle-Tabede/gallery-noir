import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import AuthContext from '../src/context/AuthContext';
import { PasswordField } from '../src/components/auth/PasswordField';
import { OtpForm } from '../src/components/auth/OtpForm';
import RegisterPage from '../src/pages/RegisterPage';
import AccountPage from '../src/pages/AccountPage';
import { WishlistProvider, useWishlist } from '../src/context/WishlistContext';
import api from '../src/api/client';
import { updateProfile } from '../src/api/services';
import DOMPurify from 'dompurify';
vi.mock('../src/api/client',()=>({default:{get:vi.fn(),put:vi.fn(),delete:vi.fn()}}));
vi.mock('../src/api/services',()=>({updateProfile:vi.fn(),changeEmail:vi.fn(),changePassword:vi.fn()}));
vi.mock('sonner',()=>({toast:Object.assign(vi.fn(),{success:vi.fn(),error:vi.fn()})}));
afterEach(()=>{cleanup();vi.clearAllMocks();});
const user={id:1,full_name:'Test Collector',email:'collector@example.com',phone:'0821234567',role:'customer',email_verified_at:'2026-09-09'};
const wrap=(child,auth={})=><HelmetProvider><AuthContext.Provider value={{user,loading:false,setUser:vi.fn(),...auth}}><MemoryRouter>{child}</MemoryRouter></AuthContext.Provider></HelmetProvider>;

describe('customer account UI',()=>{
    it('eye controls are labelled, toggle visibility and do not submit',()=>{
        const submit=vi.fn();
        render(<form onSubmit={submit}><PasswordField id="password" value="sample phrase" onChange={()=>{}} /></form>);
        expect(screen.getByLabelText('Password').type).toBe('password');
        fireEvent.click(screen.getByRole('button',{name:'Show password'}));
        expect(screen.getByLabelText('Password').type).toBe('text');
        fireEvent.click(screen.getByRole('button',{name:'Hide password'}));
        expect(screen.getByLabelText('Password').type).toBe('password');expect(submit).not.toHaveBeenCalled();
    });
    it('strength meter changes as the password changes',()=>{
        const {rerender}=render(<PasswordField id="password" strength value="password" onChange={()=>{}} />);
        const weak=Number(screen.getByRole('meter').getAttribute('aria-valuenow'));
        rerender(<PasswordField id="password" strength value="orchid river bronze constellation" onChange={()=>{}} />);
        expect(Number(screen.getByRole('meter').getAttribute('aria-valuenow'))).toBeGreaterThan(weak);
        expect(screen.getByText('Strong')).toBeTruthy();
    });
    it('signup switches to verification and retains no authenticated user prematurely',async()=>{
        const register=vi.fn().mockResolvedValue({requires_otp:true,challenge_id:'test-id',purpose:'register'});
        render(wrap(<RegisterPage />,{user:null,register}));
        for(const [label,value] of [['First name','Test'],['Last name','Collector'],['Email address','collector@example.com'],['Mobile number','0821234567'],['Password','Cedar!82'],['Confirm password','Cedar!82']]) {
            fireEvent.change(screen.getByLabelText(label,{exact:true}),{target:{value}});
        }
        fireEvent.click(screen.getByRole('button',{name:'Continue to email verification'}));
        await screen.findByText('Check your inbox.');expect(register).toHaveBeenCalledTimes(1);
        expect(screen.queryByText('Welcome, Test.')).toBeNull();
        expect(screen.getByRole('button',{name:/Send another code in/}).disabled).toBe(true);
    });
    it('shows the accounts-opening-soon notice with a contact link instead of an error',async()=>{
        const register=vi.fn().mockRejectedValue({response:{status:503,data:{message:'Collector accounts are opening soon.',details:{reason:'accounts_opening_soon'}}}});
        render(wrap(<RegisterPage />,{user:null,register}));
        for(const [label,value] of [['First name','Test'],['Last name','Collector'],['Email address','visitor@example.com'],['Mobile number','0821234567'],['Password','Cedar!82'],['Confirm password','Cedar!82']]) {
            fireEvent.change(screen.getByLabelText(label,{exact:true}),{target:{value}});
        }
        fireEvent.click(screen.getByRole('button',{name:'Continue to email verification'}));
        const notice=await screen.findByRole('status');
        expect(notice.textContent).toMatch(/Collector accounts are opening soon/);
        expect(screen.getByRole('link',{name:'Contact the studio'}).getAttribute('href')).toBe('/contact');
        expect(screen.queryByRole('alert')).toBeNull();
    });
    it('OTP errors are visible and completion only follows successful verification',async()=>{
        const verify=vi.fn().mockRejectedValueOnce({response:{data:{message:'Code expired'}}}).mockResolvedValueOnce(user);
        const complete=vi.fn();
        render(wrap(<OtpForm challenge={{challenge_id:'opaque-id',purpose:'login'}} email="collector@example.com" onComplete={complete} onResend={vi.fn()} onCancel={vi.fn()} />,{verify}));
        fireEvent.change(screen.getByLabelText('Verification code'),{target:{value:'123456'}});
        fireEvent.click(screen.getByRole('button',{name:'Verify and continue'}));
        await screen.findByText('Code expired');expect(complete).not.toHaveBeenCalled();
        fireEvent.click(screen.getByRole('button',{name:'Verify and continue'}));
        await waitFor(()=>expect(complete).toHaveBeenCalledTimes(1));
        expect(verify).toHaveBeenCalledWith('opaque-id','123456',undefined);
    });
    it('account edits only submit the allowed profile fields',async()=>{
        api.get.mockResolvedValue({data:[]});updateProfile.mockResolvedValue({...user,full_name:'Updated Collector'});
        const setUser=vi.fn();render(wrap(<WishlistProvider><AccountPage /></WishlistProvider>,{setUser}));
        fireEvent.change(screen.getByLabelText('Full name'),{target:{value:'Updated Collector'}});
        fireEvent.click(screen.getByRole('button',{name:'Save details'}));
        await screen.findByText('Your profile has been updated.');
        expect(updateProfile).toHaveBeenCalledWith({full_name:'Updated Collector',phone:'0821234567'});
        expect(setUser).toHaveBeenCalledWith({...user,full_name:'Updated Collector'});
        expect(screen.getByRole('link',{name:/View my wishlist/}).getAttribute('href')).toBe('/wishlist');
    });
    it('changing accounts hides the previous customer’s wishlist immediately',async()=>{
        function Selection(){const {wishlist}=useWishlist();return <p data-testid="saved">{wishlist.join(',')}</p>;}
        api.get.mockResolvedValueOnce({data:['private-selection']}).mockImplementationOnce(()=>new Promise(()=>{}));
        const {rerender}=render(wrap(<WishlistProvider><Selection /></WishlistProvider>));
        await waitFor(()=>expect(screen.getByTestId('saved').textContent).toBe('private-selection'));
        rerender(wrap(<WishlistProvider><Selection /></WishlistProvider>,{user:{...user,id:2}}));
        expect(screen.getByTestId('saved').textContent).toBe('');
    });
    it('journal sanitizer removes executable markup while preserving article formatting',()=>{
        const html=DOMPurify.sanitize('<p>Art</p><img src=x onerror="alert(1)"><script>alert(1)</script><a href="javascript:alert(1)">Read</a>',{USE_PROFILES:{html:true}});
        expect(html).toContain('<p>Art</p>');expect(html).not.toMatch(/onerror|<script|javascript:/);
    });
});

it('sidebar switches forms, keeps profile drafts and exposes wishlist navigation',async()=>{
    api.get.mockResolvedValue({data:[]});
    render(wrap(<WishlistProvider><AccountPage /></WishlistProvider>));
    fireEvent.change(screen.getByLabelText('Full name'),{target:{value:'Unsaved Name'}});
    fireEvent.click(screen.getByRole('link',{name:'Password & security'}));
    expect(screen.queryByLabelText('Full name')).toBeNull();
    expect(screen.getByLabelText('New password').minLength).toBe(8);
    expect(screen.getByRole('link',{name:'Password & security'}).getAttribute('aria-current')).toBe('page');
    fireEvent.click(screen.getByRole('link',{name:'Email address'}));
    expect(screen.getByLabelText('New email address')).toBeTruthy();
    fireEvent.click(screen.getByRole('link',{name:'My collection'}));
    expect(screen.getByRole('link',{name:/Browse saved works/}).getAttribute('href')).toBe('/wishlist');
    fireEvent.click(screen.getByRole('link',{name:'Personal details'}));
    expect(screen.getByLabelText('Full name').value).toBe('Unsaved Name');
});
it('resend uses server wait time on success and clears the old code',async()=>{
    const resend=vi.fn().mockResolvedValue({resend_after:90});
    render(wrap(<OtpForm challenge={{challenge_id:'id',purpose:'login',resend_after:0}} email="collector@example.com" onResend={resend} onComplete={vi.fn()} onCancel={vi.fn()} />));
    fireEvent.change(screen.getByLabelText('Verification code'),{target:{value:'123456'}});
    fireEvent.click(screen.getByRole('button',{name:'Send another code'}));
    await screen.findByRole('button',{name:'Send another code in 90s'});
    expect(screen.getByLabelText('Verification code').value).toBe('');
});
it('resend shows delivery errors and honors rate-limit retry time',async()=>{
    const resend=vi.fn().mockRejectedValue({response:{status:429,data:{message:'Please wait 120 seconds.',details:{retry_after:120}}}});
    render(wrap(<OtpForm challenge={{challenge_id:'id',purpose:'reset',resend_after:0}} email="collector@example.com" onResend={resend} onComplete={vi.fn()} onCancel={vi.fn()} />));
    expect(screen.getByLabelText('Password').minLength).toBe(8);
    fireEvent.click(screen.getByRole('button',{name:'Send another code'}));
    await screen.findByRole('alert');
    expect(screen.getByRole('button',{name:'Send another code in 120s'}).disabled).toBe(true);
});
