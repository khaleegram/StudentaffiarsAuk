<?php

namespace App\Http\Controllers;

use App\Models\{Association, Programme};
use Illuminate\Http\Request;

/** Public, server-rendered pages so search engines can index the university's clubs and associations. No member data is shown. */
class PublicController extends Controller
{
    private function upcoming()
    {
        return Programme::with('association:id,name,slug')->where('status', 'open')
            ->where(fn ($q) => $q->whereNull('starts_at')->orWhere('starts_at', '>=', now()->subDay()))
            ->orderBy('starts_at');
    }

    public function home(Request $request)
    {
        if ($request->user()) {
            return redirect('/dashboard');
        }

        return view('public.home', [
            'associations' => Association::where('is_active', true)->orderBy('name')->get(['name', 'slug', 'description']),
            'programmes' => $this->upcoming()->limit(6)->get(),
        ]);
    }

    public function associations()
    {
        return view('public.associations', ['associations' => Association::where('is_active', true)->orderBy('name')->get(['name', 'slug', 'description'])]);
    }

    public function association(string $slug)
    {
        $association = Association::where('is_active', true)->where('slug', $slug)->firstOrFail();

        return view('public.association', [
            'association' => $association,
            'programmes' => $this->upcoming()->where('association_id', $association->id)->limit(10)->get(),
        ]);
    }

    public function sitemap()
    {
        $urls = collect([['/', null], ['/associations', null], ['/login', null], ['/register', null]]);
        Association::where('is_active', true)->get(['slug', 'updated_at'])->each(fn ($a) => $urls->push(["/associations/{$a->slug}", $a->updated_at]));

        $xml = '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
            .$urls->map(fn ($u) => '<url><loc>'.e(url($u[0])).'</loc>'.($u[1] ? '<lastmod>'.$u[1]->toAtomString().'</lastmod>' : '').'</url>')->implode('')
            .'</urlset>';

        return response($xml, 200, ['Content-Type' => 'application/xml']);
    }
}
